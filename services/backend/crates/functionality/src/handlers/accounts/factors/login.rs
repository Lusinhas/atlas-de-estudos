use axum::extract::{Request, State};
use axum::response::Response;

use crate::services::accounts::session::{identify, promote};
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::field;
use atlas_interface::response::{Result, reply};

use crate::services::accounts::{passkey, totp};
use crate::{
    handlers::accounts::factors::manage::request,
    services::accounts::passkey::origin::Origin,
};

#[worker::send]
pub(crate) async fn totp(
    State(env): State<worker::Env>,
    req: Request,
) -> Result<Response> {
    let (db, student, _, req, body) = request(&env, req, "pending", 4096).await?;
    totp::login(&env, &db, &student, field(&body, "code", 6)?).await?;

    promote(&db, &req, &student).await
}

#[worker::send]
pub(crate) async fn start_passkey(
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
pub(crate) async fn finish_passkey(
    State(env): State<worker::Env>,
    req: Request,
) -> Result<Response> {
    let (db, student, origin, req, body) =
        request(&env, req, "pending", 32_768).await?;
    passkey::verify_login(&db, &student, &origin, &body["credential"]).await?;

    promote(&db, &req, &student).await
}
