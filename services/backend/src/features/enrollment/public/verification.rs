use std::sync::Arc;

use axum::Extension;
use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use worker::{Context, Env};

use crate::features::account::access::origin;
use crate::features::student::policy::{email, limit, network_limit, settings};
use crate::platform::{crypto::hash, store::Db};
use crate::transport::request::{field, json_body};
use crate::transport::response::{Failure, Result, reply};

use super::super::delivery;

#[worker::send]
pub(super) async fn resend(
    State(env): State<Env>,
    context: Option<Extension<Arc<Context>>>,
    req: Request,
) -> Result<Response> {
    origin::require(&req, &env)?;
    let db = Db::open(&env)?;
    let headers = req.headers().clone();
    delivery::readiness(&env, &settings(&db).await?)?;
    let address = email(&json_body(req, 4096).await?)?;
    limit(&db, &headers, "resend", &address).await?;

    delivery::queue(
        context.map(|Extension(value)| value),
        env,
        address,
        None,
        true,
    );

    Ok(reply(202, json!({"ok":true})))
}

#[worker::send]
pub(super) async fn verify(State(env): State<Env>, req: Request) -> Result<Response> {
    origin::require(&req, &env)?;
    let db = Db::open(&env)?;
    let headers = req.headers().clone();
    let data = json_body(req, 4096).await?;
    let token = field(&data, "token", 64)?;
    network_limit(&db, &headers, "verify").await?;

    if !delivery::valid_token(token) {
        return Err(invalid());
    }

    let digest = hash(token.as_bytes());
    let args = [json!(digest)];
    db.one(
        "UPDATE student_users SET email_verified=1
        WHERE disabled=0 AND email_verified=0 AND id=(
            SELECT student_id FROM student_verifications
            WHERE token_hash=? AND expires_at>unixepoch()
        ) RETURNING id",
        &args,
    )
    .await?
    .ok_or_else(invalid)?;

    Ok(reply(200, json!({"ok":true})))
}

fn invalid() -> Failure {
    Failure(
        400,
        "VERIFICATION_INVALID",
        "O código de confirmação é inválido ou expirou.",
    )
}
