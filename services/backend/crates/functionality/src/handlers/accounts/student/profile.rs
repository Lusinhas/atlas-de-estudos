use axum::{
    extract::{Request, State},
    response::Response,
};

use crate::queries::accounts::student::profile::rename;
use crate::services::accounts::policy::username;
use crate::services::accounts::{access::origin, session};
use atlas_infrastructure::queries::Db;
use atlas_interface::{
    models::{Failure, Result, reply},
    services::json_body,
};
use worker::Env;

#[worker::send]
pub(crate) async fn update(
    State(env): State<Env>,
    mut req: Request,
) -> Result<Response> {
    origin::require(&req, &env)?;
    let db = Db::open(&env)?;
    let owner = session::identify(&db, &req, "full", &env).await?;
    let body = std::mem::take(req.body_mut());
    let data = json_body(Request::new(body), 1024).await?;
    let name = username::read(&data)?;

    if let Some(row) = rename(&db, &owner, name).await? {
        return Ok(reply(200, row));
    }

    session::identify(&db, &req, "full", &env).await?;
    Err(Failure(
        409,
        "USERNAME_TAKEN",
        "Esse nome de usuário já está em uso.",
    ))
}
