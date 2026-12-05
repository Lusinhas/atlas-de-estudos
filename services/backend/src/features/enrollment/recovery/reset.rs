use axum::{
    extract::{Request, State},
    response::Response,
};
use serde_json::json;
use worker::Env;

use crate::{
    features::{
        account::{access::origin, signin::password},
        student::policy::network_limit,
    },
    platform::{crypto::hash, store::Db},
    transport::{
        request::{field, json_body},
        response::{Failure, Result, reply},
    },
};

use super::super::delivery::valid_token;

#[worker::send]
pub(super) async fn complete(State(env): State<Env>, req: Request) -> Result<Response> {
    origin::require(&req, &env)?;
    let db = Db::open(&env)?;
    network_limit(&db, req.headers(), "reset-complete").await?;

    let data = json_body(req, 4096).await?;
    let token = field(&data, "token", 64)?;
    if !valid_token(token) {
        return Err(invalid());
    }

    let digest = json!(hash(token.as_bytes()));
    db.one(
        "SELECT 1 FROM student_password_resets r JOIN student_users u
         ON u.id=r.student_id AND u.disabled=0
         WHERE r.token_hash=? AND r.expires_at>unixepoch()",
        std::slice::from_ref(&digest),
    )
    .await?
    .ok_or_else(invalid)?;

    let encoded = password::encode(field(&data, "password", 512)?)?;
    db.one(
        "UPDATE student_users SET password_hash=?1
         WHERE disabled=0 AND id=(SELECT student_id FROM student_password_resets
            WHERE token_hash=?2 AND expires_at>unixepoch())
         RETURNING id",
        &[json!(encoded), digest],
    )
    .await?
    .ok_or_else(invalid)?;

    Ok(reply(200, json!({"ok":true})))
}

fn invalid() -> Failure {
    Failure(
        400,
        "RESET_INVALID",
        "O link para redefinir a senha é inválido ou expirou.",
    )
}
