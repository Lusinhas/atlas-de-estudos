use serde_json::{Value, json};

use crate::features::student::session::Identity;
use crate::platform::store::Db;
use crate::transport::request::field;
use crate::transport::response::{Failure, Result};

use super::super::http::Origin;
use super::super::store::{attempt, consume, save};
use super::{assertion, credentials};

const LOGIN: &str = "passkey-login";

pub(in crate::features::factors) async fn start(
    db: &Db,
    student: &Identity,
    origin: &Origin,
) -> Result<Value> {
    let credentials = credentials(db, &student.id).await?;

    if credentials.is_empty() {
        return Err(Failure::denied());
    }

    let options = super::options(origin, json!(credentials)).await?;
    save(
        db,
        student,
        LOGIN,
        &origin.value,
        json!({ "challenge": options["challenge"] }),
    )
    .await?;

    Ok(json!({ "publicKey": options }))
}

pub(in crate::features::factors) async fn finish(
    db: &Db,
    student: &Identity,
    origin: &Origin,
    credential: &Value,
) -> Result<()> {
    attempt(db, &student.id).await?;
    let state = consume(db, student, LOGIN, &origin.value).await?;
    let id = field(credential, "id", 1400)?;
    let row = db
        .one(
            "SELECT credential FROM student_passkeys WHERE student_id=? AND id=?",
            &[json!(student.id), json!(id)],
        )
        .await?
        .ok_or_else(Failure::denied)?;
    let raw = row["credential"].as_str().ok_or_else(Failure::denied)?;
    let stored: Value = serde_json::from_str(raw).map_err(|_| Failure::denied())?;
    let counter = assertion(
        &student.id,
        origin,
        &state["challenge"],
        credential,
        &stored,
    )
    .await?;
    let used = db
        .one(
            "UPDATE student_passkeys SET credential=json_set(credential,'$.counter',?)
         WHERE student_id=? AND id=? AND credential=? RETURNING id",
            &[json!(counter), json!(student.id), json!(id), json!(raw)],
        )
        .await?;

    used.map(|_| ()).ok_or_else(Failure::denied)
}
