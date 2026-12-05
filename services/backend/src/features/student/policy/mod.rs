mod access;
mod fields;

pub(crate) use access::gate;
pub(crate) use fields::email;

use axum::http::HeaderMap;
use serde_json::{Value, json};

use crate::features::account::signin::limits;
use crate::platform::store::Db;
use crate::transport::{
    request::header,
    response::{Failure, Result},
};

pub(crate) async fn settings(db: &Db) -> Result<Value> {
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

pub(crate) async fn limit(
    db: &Db,
    headers: &HeaderMap,
    scope: &str,
    email: &str,
) -> Result<()> {
    let ip = network_actor(headers, scope);
    limits::check(db, &ip, &format!("student:{scope}:{email}")).await
}

pub(crate) async fn network_limit(
    db: &Db,
    headers: &HeaderMap,
    scope: &str,
) -> Result<()> {
    limits::network(db, &network_actor(headers, scope)).await
}

fn network_actor(headers: &HeaderMap, scope: &str) -> String {
    format!("student:{scope}:{}", header(headers, "cf-connecting-ip"))
}
