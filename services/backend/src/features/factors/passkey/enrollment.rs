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

    let options = run(
        Ceremony::CreateOptions,
        json!({
            "rp": origin.rp,
            "student": student.id,
            "email": student.email,
            "credentials": credentials,
        }),
    )
    .await?;
    save(
        db,
        student,
        ENROLL,
        &origin.value,
        json!({
            "challenge": options["challenge"], "label": label,
        }),
    )
    .await?;

    Ok(json!({ "publicKey": options }))
}

pub(in crate::features::factors) async fn finish(
    db: &Db,
    student: &Identity,
    origin: &Origin,
    credential: &Value,
) -> Result<Value> {
    attempt(db, &student.id).await?;
    let state = consume(db, student, ENROLL, &origin.value).await?;
    let confirmed = run(
        Ceremony::VerifyCreation,
        json!({
            "rp": origin.rp, "origin": origin.value,
            "challenge": state["challenge"], "credential": credential,
        }),
    )
    .await?;
    let id = confirmed["id"].as_str().ok_or_else(Failure::denied)?;
    let options = options(origin, json!([{ "id": id }])).await?;
    save(db, student, CONFIRM, &origin.value, json!({
        "challenge": options["challenge"], "label": state["label"], "stored": confirmed,
    })).await?;

    Ok(json!({ "publicKey": options }))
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

    stored["counter"] = json!(
        assertion(
            &student.id,
            origin,
            &state["challenge"],
            credential,
            &stored
        )
        .await?
    );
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
