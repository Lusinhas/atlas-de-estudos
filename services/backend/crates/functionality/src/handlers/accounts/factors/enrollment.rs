use axum::extract::{Request, State};
use axum::response::Response;

use crate::services::accounts::session::Identity;
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::field;
use atlas_interface::response::{Result, reply};

use crate::handlers::accounts::factors::manage::{
    done, others, reauthenticate, request,
};
use crate::{
    queries::accounts::factors,
    services::accounts::{passkey, totp},
};

#[worker::send]
pub(crate) async fn start_totp(
    State(env): State<worker::Env>,
    req: Request,
) -> Result<Response> {
    let (db, student, origin, _, body) = request(&env, req, "full", 4096).await?;
    confirm_existing(&db, &student).await?;
    reauthenticate(&db, &student, &body).await?;

    Ok(reply(
        200,
        totp::start(&env, &db, &student, &origin.value).await?,
    ))
}

#[worker::send]
pub(crate) async fn finish_totp(
    State(env): State<worker::Env>,
    req: Request,
) -> Result<Response> {
    let (db, student, origin, _, body) = request(&env, req, "full", 4096).await?;
    totp::finish(&env, &db, &student, &origin.value, field(&body, "code", 6)?).await?;
    others(&env, &student).await;

    Ok(done())
}

#[worker::send]
pub(crate) async fn start_passkey(
    State(env): State<worker::Env>,
    req: Request,
) -> Result<Response> {
    let (db, student, origin, _, body) = request(&env, req, "full", 4096).await?;
    confirm_existing(&db, &student).await?;
    reauthenticate(&db, &student, &body).await?;
    let label = field(&body, "label", 100)?.trim();

    Ok(reply(
        200,
        passkey::start(&db, &student, &origin, label).await?,
    ))
}

#[worker::send]
pub(crate) async fn finish_passkey(
    State(env): State<worker::Env>,
    req: Request,
) -> Result<Response> {
    let (db, student, origin, _, body) = request(&env, req, "full", 32_768).await?;
    Ok(reply(
        200,
        passkey::finish(&db, &student, &origin, &body["credential"]).await?,
    ))
}

#[worker::send]
pub(crate) async fn confirm_passkey(
    State(env): State<worker::Env>,
    req: Request,
) -> Result<Response> {
    let (db, student, origin, _, body) = request(&env, req, "full", 32_768).await?;
    passkey::confirm(&db, &student, &origin, &body["credential"]).await?;
    others(&env, &student).await;

    Ok(done())
}

async fn confirm_existing(db: &Db, student: &Identity) -> Result<()> {
    if !factors::methods(db, &student.id).await?.is_empty() {
        factors::recent(db, student).await?;
    }

    Ok(())
}
