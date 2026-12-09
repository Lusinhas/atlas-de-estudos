use std::sync::Arc;

use axum::Extension;
use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use worker::{Context, Env};

use crate::services::accounts::access::origin;
use crate::services::accounts::policy::{
    effective_settings, email, limit, network_limit,
};
use atlas_infrastructure::{queries::Db, services::crypto::hash};
use atlas_interface::models::{Failure, Result, reply};
use atlas_interface::services::{field, json_body};

use crate::queries::accounts::enrollment::token;
use crate::services::accounts::delivery;

#[worker::send]
pub(crate) async fn resend(
    State(env): State<Env>,
    context: Option<Extension<Arc<Context>>>,
    req: Request,
) -> Result<Response> {
    origin::require(&req, &env)?;
    let db = Db::open(&env)?;
    let headers = req.headers().clone();
    delivery::readiness(&env, &effective_settings(&db, &env).await?)?;
    let address = email(&json_body(req, 4096).await?)?;
    limit(&db, &headers, "resend", &address)
        .await?
        .record()
        .await?;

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
pub(crate) async fn verify(State(env): State<Env>, req: Request) -> Result<Response> {
    origin::require(&req, &env)?;
    let db = Db::open(&env)?;
    let headers = req.headers().clone();
    let data = json_body(req, 4096).await?;
    let token = field(&data, "token", 64)?;
    let limiter = network_limit(&db, &headers, "verify").await?;

    limiter.settle(confirm(&db, token).await).await?;

    Ok(reply(200, json!({"ok":true})))
}

async fn confirm(db: &Db, token: &str) -> Result<()> {
    if !token::valid_token(token) {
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

    Ok(())
}

fn invalid() -> Failure {
    Failure(
        400,
        "VERIFICATION_INVALID",
        "O código de confirmação é inválido ou expirou.",
    )
}
