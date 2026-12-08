use std::sync::Arc;

use axum::{
    Extension,
    extract::{Request, State},
    response::Response,
};
use serde_json::json;
use worker::{Context, Env};

use crate::{
    features::{
        account::access::origin,
        site::short_name,
        student::policy::{email, limit},
    },
    platform::{
        crypto::{hash, random},
        store::Db,
    },
    transport::{
        request::json_body,
        response::{Result, reply},
    },
};

use super::super::delivery;

#[worker::send]
pub(super) async fn send(
    State(env): State<Env>,
    context: Option<Extension<Arc<Context>>>,
    req: Request,
) -> Result<Response> {
    super::require_delivery(&env)?;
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
    let saved = db
        .one(
            "INSERT INTO student_password_resets(token_hash,student_id,expires_at)
             SELECT ?1,id,unixepoch()+900 FROM student_users
             WHERE email=?2 AND disabled=0 RETURNING student_id",
            &[json!(digest), json!(address)],
        )
        .await?;

    if saved.is_none() {
        return Ok(());
    }

    let site = short_name(&db).await;

    if sender.reset(address, &token, &site).await.is_err() {
        db.run(
            "DELETE FROM student_password_resets WHERE token_hash=?",
            &[json!(digest)],
        )
        .await?;
    }

    Ok(())
}
