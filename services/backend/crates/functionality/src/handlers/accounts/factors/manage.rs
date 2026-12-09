use axum::body::Body;
use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::{Value, json};

use crate::services::accounts::password::MAX_BYTES;
use crate::services::accounts::session::{Identity, check_password, identify};
use crate::services::notebook::live;
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::{field, json_body};
use atlas_interface::response::{Result, reply};

use crate::queries::accounts::factors::{
    attempt, descriptors, methods, recent, remove,
};
use crate::services::accounts::passkey::origin::Origin;

#[worker::send]
pub(crate) async fn list(
    State(env): State<worker::Env>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    let student = identify(&db, &req, "full", &env).await?;
    let passkeys = descriptors(&db, &student.id).await?;
    let totp = methods(&db, &student.id).await?.contains(&"totp");

    Ok(reply(200, json!({ "totp": totp, "passkeys": passkeys })))
}

#[worker::send]
pub(crate) async fn revoke(
    State(env): State<worker::Env>,
    req: Request,
) -> Result<Response> {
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

pub(crate) async fn others(env: &worker::Env, student: &Identity) {
    live::revoke(env, &student.id, Some(&student.token_hash)).await;
}

pub(crate) async fn request(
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

pub(crate) async fn reauthenticate(
    db: &Db,
    student: &Identity,
    body: &Value,
) -> Result<()> {
    attempt(db, &student.id).await?;
    check_password(db, student, field(body, "password", MAX_BYTES)?).await
}

pub(crate) fn done() -> Response {
    reply(200, json!({ "ok": true }))
}
