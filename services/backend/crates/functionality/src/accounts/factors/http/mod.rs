mod enrollment;
mod login;
mod origin;

use axum::Router;
use axum::body::Body;
use axum::extract::{Request, State};
use axum::response::Response;
use axum::routing::{get, post};
use serde_json::{Value, json};

use crate::accounts::account::password::MAX_BYTES;
use crate::accounts::student::session::{Identity, check_password, identify};
use crate::services::notebook::live;
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::{field, json_body};
use atlas_interface::response::{Result, reply};

use super::store::{attempt, descriptors, methods, recent, remove};
pub(crate) use origin::Origin;

pub fn routes() -> Router<worker::Env> {
    Router::new().nest(
        "/api/student/mfa",
        Router::new()
            .route("/", get(list))
            .route("/totp/start", post(enrollment::start_totp))
            .route("/totp/finish", post(enrollment::finish_totp))
            .route("/passkeys/start", post(enrollment::start_passkey))
            .route("/passkeys/finish", post(enrollment::finish_passkey))
            .route("/passkeys/confirm", post(enrollment::confirm_passkey))
            .route("/login/totp", post(login::totp))
            .route("/login/passkeys/start", post(login::start_passkey))
            .route("/login/passkeys/finish", post(login::finish_passkey))
            .route("/remove", post(revoke)),
    )
}

#[worker::send]
async fn list(State(env): State<worker::Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let student = identify(&db, &req, "full", &env).await?;
    let passkeys = descriptors(&db, &student.id).await?;
    let totp = methods(&db, &student.id).await?.contains(&"totp");

    Ok(reply(200, json!({ "totp": totp, "passkeys": passkeys })))
}

#[worker::send]
async fn revoke(State(env): State<worker::Env>, req: Request) -> Result<Response> {
    let (db, student, _, _, body) = request(&env, req, "full", 4096).await?;
    recent(&db, &student).await?;
    reauthenticate(&db, &student, &body).await?;
    remove(
        &db,
        &student,
        field(&body, "method", 10)?,
        body["id"].as_str(),
    )
    .await?;
    others(&env, &student).await;

    Ok(done())
}

async fn others(env: &worker::Env, student: &Identity) {
    live::revoke(env, &student.id, Some(&student.token_hash)).await;
}

async fn request(
    env: &worker::Env,
    req: Request,
    level: &str,
    max: usize,
) -> Result<(Db, Identity, Origin, Request, Value)> {
    let origin = Origin::require(&req, env)?;
    let db = Db::open(env)?;
    let student = identify(&db, &req, level, env).await?;
    let (parts, body) = req.into_parts();
    let data = json_body(Request::new(body), max).await?;

    Ok((
        db,
        student,
        origin,
        Request::from_parts(parts, Body::empty()),
        data,
    ))
}

async fn reauthenticate(db: &Db, student: &Identity, body: &Value) -> Result<()> {
    attempt(db, &student.id).await?;
    check_password(db, student, field(body, "password", MAX_BYTES)?).await
}

fn done() -> Response {
    reply(200, json!({ "ok": true }))
}
