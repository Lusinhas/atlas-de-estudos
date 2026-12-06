use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::Value;
use worker::Env;

use crate::features::account::authorize_admin;
use crate::features::student::policy::settings;
use crate::platform::store::Db;
use crate::transport::request::json_body;
use crate::transport::response::{Failure, Result, reply};

use super::super::delivery;

#[worker::send]
pub(super) async fn read(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize_admin(&db, &req, &env).await?;

    Ok(reply(200, settings(&db).await?))
}

#[worker::send]
pub(super) async fn change(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize_admin(&db, &req, &env).await?;
    let data = json_body(req, 4096).await?;
    let values = patch(&data)?;

    if values[2] == true {
        delivery::configured(&env)?;
    }

    let result = db.commit(vec![
        db.guard(
            "SELECT 1 FROM student_settings WHERE id=1 AND (
                coalesce(?1,access_required)=0 OR
                (access_required=1 AND (email_verification_required=1 OR coalesce(?2,0)=0)) OR
                EXISTS(SELECT 1 FROM student_users WHERE role='admin' AND disabled=0
                       AND (coalesce(?2,email_verification_required)=0 OR email_verified=1))
             )",
            &[values[0].clone(), values[2].clone()],
        )?,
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
    .await;

    if result.as_ref().is_err_and(|failure| failure.0 == 409) {
        return Err(Failure(
            409,
            "ADMIN_REQUIRED",
            "Crie um administrador ativo e confirme seu e-mail se a política exigir.",
        ));
    }
    result?;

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
