pub(crate) mod access;
pub mod limits;
pub(crate) mod password;
pub(crate) mod signin;

use signin::{login, session};

pub(crate) use access::{authorize, authorize_admin, staff};
use axum::extract::{Request, State};
use axum::response::Response;
use axum::routing::{get, post};
use serde_json::json;
use worker::Env;

use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Result, reply};

pub fn routes() -> axum::Router<Env> {
    axum::Router::new()
        .route("/api/admin/login", post(login::login))
        .route("/api/admin/me", get(me))
        .route("/api/admin/logout", post(logout))
        .route("/api/admin/password", post(login::password))
}

#[worker::send]
async fn me(State(env): State<Env>, req: Request) -> Result<Response> {
    let user = authorize(&Db::open(&env)?, &req, &env).await?;
    Ok(reply(200, user.public()))
}

#[worker::send]
async fn logout(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let user = authorize(&db, &req, &env).await?;
    if user.student {
        return crate::accounts::student::logout(State(env), req).await;
    }

    let audit = user.audit(&db, "logout", "session", "")?;
    let close = db.sql(
        "UPDATE admin_sessions SET revoked_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
            WHERE id=?",
        &[user.session.into()],
    )?;
    db.commit(vec![audit, close]).await?;

    let mut response = reply(200, json!({ "ok": true }));
    session::cookies(&mut response, &req, "", "", 0)?;

    Ok(response)
}
