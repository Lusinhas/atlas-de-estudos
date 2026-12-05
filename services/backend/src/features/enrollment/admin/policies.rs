use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::Value;
use worker::Env;

use crate::features::account::authorize;
use crate::features::student::policy::settings;
use crate::platform::store::Db;
use crate::transport::request::json_body;
use crate::transport::response::{Failure, Result, reply};

use super::super::delivery;

#[worker::send]
pub(super) async fn read(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize(&db, &req, &env).await?;

    Ok(reply(200, settings(&db).await?))
}

#[worker::send]
pub(super) async fn change(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let data = json_body(req, 4096).await?;
    let values = patch(&data)?;

    if values[2] == true {
        delivery::configured(&env)?;
    }

    db.commit(vec![
        admin.audit(&db, "update", "student_settings", "1")?,
        db.sql(
            "UPDATE student_settings SET
             access_required=coalesce(?1,access_required),
             registration_open=coalesce(?2,registration_open),
             email_verification_required=coalesce(?3,email_verification_required)
             WHERE id=1",
            &values,
        )?,
    ])
    .await?;

    Ok(reply(200, settings(&db).await?))
}

fn patch(value: &Value) -> Result<[Value; 3]> {
    let keys = [
        "accessRequired",
        "registrationOpen",
        "emailVerificationRequired",
    ];
    let data = value.as_object().ok_or_else(Failure::input)?;

    if data.is_empty()
        || data
            .iter()
            .any(|(key, item)| !keys.contains(&key.as_str()) || !item.is_boolean())
    {
        return Err(Failure::input());
    }

    Ok(keys.map(|key| data.get(key).cloned().unwrap_or(Value::Null)))
}
