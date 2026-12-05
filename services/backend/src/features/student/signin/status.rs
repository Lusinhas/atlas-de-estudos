use axum::{
    extract::{Request, State},
    response::Response,
};
use serde_json::{Value, json};
use worker::Env;

use crate::{
    features::{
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
    }

    policy
}

#[worker::send]
pub(in crate::features::student) async fn status(
    State(env): State<Env>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    let policy = policy::settings(&db).await?;
    let Some(user) = session::lookup(&db, &req).await? else {
        return Ok(reply(200, view(policy, None, "", &[])));
    };

    let methods = factors::methods(&db, &user.id).await?;
    let info = json!({"id":user.id,"email":user.email,"role":user.role});
    Ok(reply(200, view(policy, Some(&info), &user.level, &methods)))
}
