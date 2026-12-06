use axum::{
    extract::{Request, State},
    response::Response,
};
use serde_json::{Value, json};
use worker::Env;

use crate::{
    features::{
        enrollment::password_recovery_available,
        factors,
        student::{policy, session},
    },
    platform::store::Db,
    transport::response::{Result, reply},
};

pub(in crate::features::student) fn view(
    mut policy: Value,
    user: Option<&Value>,
    level: &str,
    methods: &[&str],
) -> Value {
    policy["authenticated"] = json!(level == "full");
    policy["pendingMfa"] = json!(level == "pending");
    policy["methods"] = json!(methods);

    if let Some(user) = user.filter(|_| level == "full") {
        policy["role"] = user["role"].clone();
        policy["id"] = user["id"].clone();
        policy["email"] = user["email"].clone();
        policy["username"] = user["username"].clone();
    }

    policy
}

#[worker::send]
pub(in crate::features::student) async fn status(
    State(env): State<Env>,
    req: Request,
) -> Result<Response> {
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

pub(super) async fn settings(db: &Db, env: &Env) -> Result<Value> {
    let mut settings = policy::effective_settings(db, env).await?;
    settings["passwordRecoveryAvailable"] = json!(password_recovery_available(env));

    Ok(settings)
}
