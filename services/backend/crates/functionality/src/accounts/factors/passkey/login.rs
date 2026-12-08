use serde_json::{Value, json};

use crate::accounts::student::session::Identity;
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::field;
use atlas_interface::response::{Failure, Result};

use super::super::ceremony;
use super::super::http::Origin;
use super::super::store::{attempt, consume, save};
use super::credentials;

const LOGIN: &str = "passkey-login";

pub(in crate::accounts::factors) async fn start(
    db: &Db,
    student: &Identity,
    origin: &Origin,
) -> Result<Value> {
    let credentials = credentials(db, &student.id).await?;

    if credentials.is_empty() {
        return Err(Failure::denied());
    }

    let options = ceremony::authentication(origin, credentials);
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

pub(in crate::accounts::factors) async fn finish(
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
    let updated = ceremony::verify(
        &student.id,
        origin,
        &state["challenge"],
        credential,
        &stored,
    )?;
    let used = db
        .one(
            "UPDATE student_passkeys SET credential=?
         WHERE student_id=? AND id=? AND credential=? RETURNING id",
            &[updated, json!(student.id), json!(id), json!(raw)],
        )
        .await?;

    used.map(|_| ()).ok_or_else(Failure::denied)
}
