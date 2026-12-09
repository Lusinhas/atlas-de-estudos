use std::sync::Arc;

use axum::{
    Extension,
    extract::{Request, State},
    response::Response,
};
use serde_json::json;
use worker::{Context, Env};

use crate::{
    queries::accounts::{recovery::reset, site::record::short_name},
    services::accounts::{
        access::origin,
        policy::{email, limit},
    },
};
use atlas_infrastructure::{
    queries::Db,
    services::crypto::{hash, random},
};
use atlas_interface::{
    models::{Result, reply},
    services::json_body,
};

use crate::services::accounts::delivery;
use crate::services::accounts::enrollment::recovery::require_delivery;

#[worker::send]
pub(crate) async fn send(
    State(env): State<Env>,
    context: Option<Extension<Arc<Context>>>,
    req: Request,
) -> Result<Response> {
    require_delivery(&env)?;
    origin::require(&req, &env)?;

    let db = Db::open(&env)?;
    let headers = req.headers().clone();
    let address = email(&json_body(req, 4096).await?)?;
    limit(&db, &headers, "reset-request", &address)
        .await?
        .record()
        .await?;

    if let Some(Extension(context)) = context {
        context.wait_until(async move {
            let _ = deliver(&env, &address).await;
        });
    }

    Ok(reply(202, json!({"ok":true})))
}

async fn deliver(env: &Env, address: &str) -> Result<()> {
    let sender = delivery::sender(env)?;
    let db = Db::open(env)?;
    let token = random(32);
    let digest = hash(token.as_bytes());
    let saved = reset::issue(&db, &digest, address).await?;

    if saved.is_none() {
        return Ok(());
    }

    let site = short_name(&db).await;

    if sender.reset(address, &token, &site).await.is_err() {
        reset::discard(&db, &digest).await?;
    }

    Ok(())
}
