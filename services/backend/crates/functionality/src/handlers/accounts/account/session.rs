use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use worker::Env;

use crate::handlers::accounts::student::credentials;
use crate::services::accounts::access::authorize;
use crate::services::accounts::session::admin;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Result, reply};

#[worker::send]
pub(crate) async fn me(State(env): State<Env>, req: Request) -> Result<Response> {
    let user = authorize(&Db::open(&env)?, &req, &env).await?;
    Ok(reply(200, user.public()))
}

#[worker::send]
pub(crate) async fn logout(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let user = authorize(&db, &req, &env).await?;
    if user.student {
        return credentials::logout(State(env), req).await;
    }

    let audit = user.audit(&db, "logout", "session", "")?;
    let close = db.sql(
        "UPDATE admin_sessions SET revoked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
            WHERE id=?",
        &[user.session.into()],
    )?;
    db.commit(vec![audit, close]).await?;

    let mut response = reply(200, json!({ "ok": true }));
    admin::cookies(&mut response, &req, "", "", 0)?;

    Ok(response)
}
