use axum::extract::{Request, State};
use axum::response::Response;

use crate::accounts::student::session::{identify, promote};
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::field;
use atlas_interface::response::{Result, reply};

use super::super::{passkey, totp};
use super::{Origin, request};

#[worker::send]
pub(super) async fn totp(
    State(env): State<worker::Env>,
    req: Request,
) -> Result<Response> {
    let (db, student, _, req, body) = request(&env, req, "pending", 4096).await?;
    totp::login(&env, &db, &student, field(&body, "code", 6)?).await?;

    promote(&db, &req, &student).await
}

#[worker::send]
pub(super) async fn start_passkey(
    State(env): State<worker::Env>,
    req: Request,
) -> Result<Response> {
    let origin = Origin::require(&req, &env)?;
    let db = Db::open(&env)?;
    let student = identify(&db, &req, "pending", &env).await?;

    Ok(reply(
        200,
        passkey::start_login(&db, &student, &origin).await?,
    ))
}

#[worker::send]
pub(super) async fn finish_passkey(
    State(env): State<worker::Env>,
    req: Request,
) -> Result<Response> {
    let (db, student, origin, req, body) =
        request(&env, req, "pending", 32_768).await?;
    passkey::verify_login(&db, &student, &origin, &body["credential"]).await?;

    promote(&db, &req, &student).await
}
