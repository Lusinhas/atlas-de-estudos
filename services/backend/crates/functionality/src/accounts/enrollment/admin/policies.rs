use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::{Value, json};
use worker::Env;

use crate::accounts::account::authorize_admin;
use crate::accounts::student::policy::{
    access_required_override, email_verification_override, forget_settings,
    registration_override, settings,
};
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::json_body;
use atlas_interface::response::{Failure, Result, reply};

use super::super::delivery;

#[worker::send]
pub(super) async fn read(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize_admin(&db, &req, &env).await?;

    view(&db, &env).await
}

#[worker::send]
pub(super) async fn change(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize_admin(&db, &req, &env).await?;
    let data = json_body(req, 4096).await?;
    let values = patch(&data)?;
    let access_override = access_required_override(&env);
    let registration = registration_override(&env);
    let verification = email_verification_override(&env);
    if (access_override.is_some() && !values[0].is_null())
        || (registration.is_some() && !values[1].is_null())
        || (verification.is_some() && !values[2].is_null())
    {
        return Err(Failure(
            409,
            "POLICY_LOCKED",
            "Esta opção é controlada pela configuração do ambiente.",
        ));
    }

    if values[2] == true {
        delivery::configured(&env)?;
    }

    let result = db.commit(vec![
        db.guard(
            "SELECT 1 FROM student_settings WHERE id=1 AND (
                (coalesce(?1,access_required)=0 AND coalesce(?3,0)=0) OR
                ((access_required=1 OR ?3=1)
                  AND (email_verification_required=1 OR coalesce(?2,0)=0)) OR
                EXISTS(SELECT 1 FROM student_users WHERE role='admin' AND disabled=0
                       AND (coalesce(?2,email_verification_required)=0 OR email_verified=1))
             ) AND (
                coalesce(?4,0)=0 OR coalesce(?3,?1,access_required)=0 OR
                EXISTS(SELECT 1 FROM student_users
                       WHERE role='admin' AND disabled=0 AND email_verified=1)
             )",
            &[
                values[0].clone(),
                values[2].clone(),
                json!(access_override),
                json!(verification),
            ],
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
    forget_settings();

    if result.as_ref().is_err_and(|failure| failure.0 == 409) {
        return Err(Failure(
            409,
            "ADMIN_REQUIRED",
            "Crie um administrador ativo e confirme seu e-mail se a política exigir.",
        ));
    }
    result?;

    view(&db, &env).await
}

async fn view(db: &Db, env: &Env) -> Result<Response> {
    let mut policy = settings(db).await?;
    if let Some(access) = access_required_override(env) {
        policy["accessRequiredOverride"] = json!(access);
    }

    if let Some(registration) = registration_override(env) {
        policy["registrationOverride"] = json!(registration);
    }

    if let Some(verification) = email_verification_override(env) {
        policy["emailVerificationRequiredOverride"] = json!(verification);
    }

    Ok(reply(200, policy))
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
