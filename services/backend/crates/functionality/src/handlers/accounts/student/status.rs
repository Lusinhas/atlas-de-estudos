use axum::{
    extract::{Request, State},
    response::Response,
};
use serde_json::{Value, json};
use worker::Env;

use crate::models::accounts::session::view;
use crate::{
    queries::accounts::factors,
    services::accounts::{enrollment::recovery::available, policy, session},
};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Result, reply};

#[worker::send]
pub(crate) async fn status(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let policy = settings(&db, &env).await?;
    let Some(user) = session::lookup(&db, &req, &env).await? else {
        return Ok(reply(200, view(policy, None, "", &[])));
    };

    let methods = factors::methods(&db, &user.id).await?;
    let info = json!({
        "id": user.id,
        "email": user.email,
        "username": user.username,
        "role": user.role
    });
    Ok(reply(200, view(policy, Some(&info), &user.level, &methods)))
}

pub(crate) async fn settings(db: &Db, env: &Env) -> Result<Value> {
    let mut settings = policy::effective_settings(db, env).await?;
    settings["passwordRecoveryAvailable"] = json!(available(env));

    Ok(settings)
}
