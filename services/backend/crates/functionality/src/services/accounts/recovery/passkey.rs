use serde_json::{Value, json};
use worker::D1PreparedStatement;

use atlas_infrastructure::data::store::Db;
use atlas_interface::request::field;
use atlas_interface::response::{Failure, Result};

use crate::services::accounts::recovery::{Origin, challenge};
use crate::{queries::accounts::factors::attempt, services::accounts::ceremony};

pub(crate) async fn proof(
    db: &Db,
    origin: &Origin,
    digest: &str,
    student: &str,
    assertion_data: &Value,
) -> Result<[D1PreparedStatement; 2]> {
    let id = valid_assertion(assertion_data)?;
    attempt(db, student).await?;

    let credential = db
        .one(
            "SELECT credential FROM student_passkeys WHERE student_id=? AND id=?",
            &[json!(student), json!(id)],
        )
        .await?
        .ok_or_else(Failure::denied)?;
    let raw = credential["credential"]
        .as_str()
        .ok_or_else(Failure::denied)?;
    let stored: Value = serde_json::from_str(raw).map_err(|_| Failure::denied())?;
    let owner = [json!(digest), json!(student), json!(origin.value)];
    let challenge = db
        .one(challenge::PROOF, &owner)
        .await?
        .ok_or_else(Failure::denied)?;
    let nonce = &challenge["challenge"];
    let updated = ceremony::verify(student, origin, nonce, assertion_data, &stored)?;

    let guard = db.guard(
        "SELECT 1 FROM student_reset_passkeys c JOIN student_passkeys p
         ON p.student_id=c.student_id WHERE c.token_hash=?1 AND c.student_id=?2
         AND c.origin=?3 AND c.challenge=?4 AND c.expires_at>unixepoch()
         AND p.id=?5 AND p.credential=?6
         AND NOT EXISTS(SELECT 1 FROM student_totp WHERE student_id=?2)",
        &[
            owner[0].clone(),
            owner[1].clone(),
            owner[2].clone(),
            nonce.clone(),
            json!(id),
            json!(raw),
        ],
    )?;
    let update = db.sql(
        "UPDATE student_passkeys SET credential=?
         WHERE student_id=? AND id=?",
        &[updated, json!(student), json!(id)],
    )?;

    Ok([guard, update])
}

fn valid_assertion(data: &Value) -> Result<&str> {
    let id = field(data, "id", 1400)?;
    let response = &data["response"];
    let encoded = ["authenticatorData", "clientDataJSON", "signature"];

    if data["type"] != "public-key"
        || data["rawId"] != id
        || !base64url(id)
        || !encoded
            .into_iter()
            .all(|name| response[name].as_str().is_some_and(base64url))
    {
        return Err(Failure::input());
    }

    Ok(id)
}

fn base64url(value: &str) -> bool {
    !value.is_empty()
        && value.len() % 4 != 1
        && value
            .bytes()
            .all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_'))
}
