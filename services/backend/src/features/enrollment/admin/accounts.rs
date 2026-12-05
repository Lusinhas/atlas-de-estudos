use std::sync::Arc;

use axum::Extension;
use axum::extract::{Path, Request, State};
use axum::response::Response;
use serde_json::json;
use worker::{Context, Env};

use crate::features::account::{authorize, signin::password};
use crate::features::student::policy::email;
use crate::platform::{crypto::random, store::Db};
use crate::transport::request::{field, identifier, json_body};
use crate::transport::response::{Failure, Result, reply};

use super::super::delivery;
use super::read::get;

#[worker::send]
pub(super) async fn create(
    State(env): State<Env>,
    context: Option<Extension<Arc<Context>>>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let data = json_body(req, 4096).await?;
    let address = email(&data)?;
    let password = password::encode(field(&data, "password", 512)?)?;
    let id = random(16);

    db.commit(vec![
        admin.audit(&db, "create", "student_users", &id)?,
        db.sql(
            "INSERT INTO student_users(id,email,password_hash) VALUES(?,?,?)",
            &[json!(id), json!(address), json!(password)],
        )?,
    ])
    .await?;

    let result = get(&db, &id).await?;
    delivery::queue(
        context.map(|Extension(value)| value),
        env,
        address,
        Some(id),
        false,
    );

    Ok(reply(201, result))
}

#[worker::send]
pub(super) async fn toggle(
    State(env): State<Env>,
    Path(id): Path<String>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    identifier(&id)?;
    let data = json_body(req, 4096).await?;
    let disabled = data["disabled"].as_bool().ok_or_else(Failure::input)?;
    get(&db, &id).await?;

    let args = [json!(id), json!(disabled)];
    db.commit(vec![
        admin.audit(&db, "update", "student_users", &id)?,
        db.sql("UPDATE student_users SET disabled=?2 WHERE id=?1", &args)?,
    ])
    .await?;

    Ok(reply(200, get(&db, &id).await?))
}
