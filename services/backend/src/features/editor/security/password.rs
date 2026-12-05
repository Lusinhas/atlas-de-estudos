use argon2::{Argon2, PasswordHasher, password_hash::SaltString};
use serde::Deserialize;
use worker::{Env, Error, Request, Response, Result};

use super::rotation::rotate;
use crate::features::editor::auth::{Session, limited, verify};
use crate::platform::{http::problem, input};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct PasswordChange {
    current_password: String,
    new_password: String,
}

pub async fn change(
    mut req: Request,
    env: &Env,
    session: &Session,
) -> Result<Response> {
    let body: PasswordChange = match input::json(&mut req, 4096).await? {
        Ok(body) => body,
        Err(response) => return Ok(response),
    };
    if body.current_password.len() > 1024
        || body.new_password.chars().count() < 12
        || body.new_password.len() > 512
    {
        return problem(
            400,
            "INVALID_INPUT",
            "Informe uma senha nova de 12 a 512 caracteres.",
        );
    }

    let db = env.d1("DB")?;
    let now = input::epoch();
    let rate_key = format!("password:{}", session.admin_id);
    if limited(&db, &rate_key, now).await? {
        return problem(
            429,
            "RATE_LIMIT",
            "Aguarde antes de tentar trocar a senha novamente.",
        );
    }

    let hash = db
        .prepare("SELECT password_hash FROM admin_users WHERE id=? AND disabled=0")
        .bind(&[session.admin_id.clone().into()])?
        .first::<String>(Some("password_hash"))
        .await?;
    let Some(hash) = hash.filter(|hash| verify(hash, body.current_password.as_bytes()))
    else {
        return problem(403, "INVALID_PASSWORD", "A senha atual não confere.");
    };
    let replacement = hash_password(body.new_password.as_bytes())?;

    rotate(&req, env, &db, session, now, &hash, &replacement).await
}

fn hash_password(password: &[u8]) -> Result<String> {
    let mut random = [0; 16];
    getrandom::fill(&mut random)
        .map_err(|_| Error::RustError("entropy unavailable".into()))?;
    let failure = |_| Error::RustError("failed to hash password".into());
    let salt = SaltString::encode_b64(&random).map_err(failure)?;

    Argon2::default()
        .hash_password(password, &salt)
        .map(|hash| hash.to_string())
        .map_err(failure)
}
