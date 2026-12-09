use serde_json::{Value, json};
use worker::Env;

use atlas_infrastructure::{
    queries::Db,
    services::cache::{self, Memo},
};
use atlas_interface::models::{Failure, Result};

static SETTINGS: Memo = Memo::new(cache::LIFETIME);

pub(crate) async fn settings(db: &Db) -> Result<Value> {
    let now = cache::now();

    if let Some(policy) = SETTINGS.get(now) {
        return Ok(policy);
    }

    let policy = stored(db).await?;

    SETTINGS.put(now, policy.clone());

    Ok(policy)
}

pub(crate) fn forget_settings() {
    SETTINGS.clear();
}

async fn stored(db: &Db) -> Result<Value> {
    let policy = db
        .one(
            "SELECT access_required,registration_open,email_verification_required
         FROM student_settings WHERE id=1",
            &[],
        )
        .await?
        .ok_or(Failure(
            503,
            "POLICY_UNAVAILABLE",
            "A configuração está indisponível.",
        ))?;

    Ok(json!({
        "accessRequired": policy["access_required"].as_i64() != Some(0),
        "registrationOpen": policy["registration_open"].as_i64() == Some(1),
        "emailVerificationRequired": policy["email_verification_required"].as_i64() != Some(0),
    }))
}

pub(crate) fn registration_override(env: &Env) -> Option<bool> {
    configured(env, "ATLAS_STUDENT_REGISTRATION_OPEN").map(|value| value == "1")
}

pub(crate) fn access_required_override(env: &Env) -> Option<bool> {
    configured(env, "ATLAS_STUDENT_ACCESS_REQUIRED").map(|value| value != "0")
}

pub(crate) fn email_verification_override(env: &Env) -> Option<bool> {
    configured(env, "ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED")
        .map(|value| value != "0")
}

pub(crate) async fn effective_settings(db: &Db, env: &Env) -> Result<Value> {
    let mut policy = settings(db).await?;

    for (key, value) in [
        ("accessRequired", access_required_override(env)),
        ("registrationOpen", registration_override(env)),
        (
            "emailVerificationRequired",
            email_verification_override(env),
        ),
    ] {
        if let Some(value) = value {
            policy[key] = json!(value);
        }
    }

    Ok(policy)
}

pub(crate) async fn access_required(
    db: &Db,
    access_override: Option<bool>,
) -> Result<bool> {
    let policy = settings(db).await?;

    Ok(access_override.unwrap_or(policy["accessRequired"] == true))
}

fn configured(env: &Env, name: &str) -> Option<String> {
    env.var(name)
        .ok()
        .map(|value| value.to_string())
        .filter(|value| !value.is_empty())
}
