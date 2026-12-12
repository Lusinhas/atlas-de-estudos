use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use worker::Env;

use crate::queries::accounts::management::policies;
use crate::services::accounts::access::authorize_admin;
use crate::services::accounts::enrollment::policies::patch;
use crate::services::accounts::policy::{
    access_required_override, email_verification_override, forget_settings,
    registration_override, settings,
};
use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Failure, Result, reply};
use atlas_interface::services::json_body;

use crate::services::accounts::delivery;

#[worker::send]
pub(crate) async fn read(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize_admin(&db, &req, &env).await?;

    view(&db, &env).await
}

#[worker::send]
pub(crate) async fn change(State(env): State<Env>, req: Request) -> Result<Response> {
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

    let result = db
        .commit(vec![
            policies::guard(&db, &values, access_override, verification)?,
            admin.audit(&db, "update", "student_settings", "1")?,
            policies::update(&db, &values)?,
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
