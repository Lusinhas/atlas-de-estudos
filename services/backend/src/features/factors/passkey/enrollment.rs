use serde_json::{Value, json};

use crate::features::student::session::Identity;
use crate::platform::store::Db;
use crate::transport::response::{Failure, Result};

use super::super::http::Origin;
use super::super::store::{activate, attempt, consume, save};
use super::bridge::{Ceremony, run};
use super::{MAX_KEYS, assertion, credentials, options};

const ENROLL: &str = "passkey-enroll";
const CONFIRM: &str = "passkey-confirm";

pub(in crate::features::factors) async fn start(
    db: &Db,
    student: &Identity,
    origin: &Origin,
    label: &str,
) -> Result<Value> {
    let credentials = credentials(db, &student.id).await?;

    if credentials.len() >= MAX_KEYS {
        return Err(Failure::conflict());
    }

    let request = json!({
        "rp": origin.rp,
        "student": student.id,
        "email": student.email,
        "credentials": credentials
    });
    let options = run(Ceremony::CreateOptions, request).await?;
    let state = json!({
        "challenge": options["challenge"],
        "label": label
    });
    save(db, student, ENROLL, &origin.value, state).await?;

    Ok(json!({"publicKey": options}))
}

pub(in crate::features::factors) async fn finish(
    db: &Db,
    student: &Identity,
    origin: &Origin,
    credential: &Value,
) -> Result<Value> {
    attempt(db, &student.id).await?;
    let state = consume(db, student, ENROLL, &origin.value).await?;
    let request = json!({
        "rp": origin.rp,
        "origin": origin.value,
        "challenge": state["challenge"],
        "credential": credential
    });
    let confirmed = run(Ceremony::VerifyCreation, request).await?;
    let id = confirmed["id"].as_str().ok_or_else(Failure::denied)?;
    let options = options(origin, json!([{"id": id}])).await?;
    let challenge = json!({
        "challenge": options["challenge"],
        "label": state["label"],
        "stored": confirmed
    });
    save(db, student, CONFIRM, &origin.value, challenge).await?;

    Ok(json!({"publicKey": options}))
}

pub(in crate::features::factors) async fn confirm(
    db: &Db,
    student: &Identity,
    origin: &Origin,
    credential: &Value,
) -> Result<()> {
    attempt(db, &student.id).await?;
    let state = consume(db, student, CONFIRM, &origin.value).await?;
    let mut stored = state["stored"].clone();

    let counter = assertion(
        &student.id,
        origin,
        &state["challenge"],
        credential,
        &stored,
    )
    .await?;
    stored["counter"] = json!(counter);
    let id = stored["id"].as_str().ok_or_else(Failure::denied)?;
    let limit = db.guard(
        "SELECT 1 WHERE (SELECT count(*) FROM student_passkeys WHERE student_id=?)<?",
        &[json!(student.id), json!(MAX_KEYS)],
    )?;
    let write = db.sql(
        "INSERT INTO student_passkeys(id,student_id,label,credential) VALUES(?,?,?,?)",
        &[json!(id), json!(student.id), state["label"].clone(), stored],
    )?;

    activate(db, student, vec![limit, write]).await
}
