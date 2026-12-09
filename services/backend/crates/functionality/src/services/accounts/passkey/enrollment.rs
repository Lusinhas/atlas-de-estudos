use serde_json::{Value, json};

use crate::services::accounts::session::Identity;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

use crate::queries::accounts::factors::{activate, attempt, consume, save};
use crate::services::accounts::ceremony;
use crate::services::accounts::passkey::origin::Origin;
use crate::services::accounts::passkey::{MAX_KEYS, credentials};

const ENROLL: &str = "passkey-enroll";
const CONFIRM: &str = "passkey-confirm";

pub(crate) async fn start(
    db: &Db,
    student: &Identity,
    origin: &Origin,
    label: &str,
) -> Result<Value> {
    let credentials = credentials(db, &student.id).await?;

    if credentials.len() >= MAX_KEYS {
        return Err(Failure::conflict());
    }

    let options = ceremony::registration(origin, student, credentials);
    let state = json!({
        "challenge": options["challenge"],
        "label": label
    });
    save(db, student, ENROLL, &origin.value, state).await?;

    Ok(json!({"publicKey": options}))
}

pub(crate) async fn finish(
    db: &Db,
    student: &Identity,
    origin: &Origin,
    credential: &Value,
) -> Result<Value> {
    attempt(db, &student.id).await?;
    let state = consume(db, student, ENROLL, &origin.value).await?;
    let confirmed =
        ceremony::register(origin, &student.id, &state["challenge"], credential)?;
    let id = confirmed["id"].as_str().ok_or_else(Failure::denied)?;
    let options = ceremony::authentication(origin, vec![json!({"id": id})]);
    let challenge = json!({
        "challenge": options["challenge"],
        "label": state["label"],
        "stored": confirmed
    });
    save(db, student, CONFIRM, &origin.value, challenge).await?;

    Ok(json!({"publicKey": options}))
}

pub(crate) async fn confirm(
    db: &Db,
    student: &Identity,
    origin: &Origin,
    credential: &Value,
) -> Result<()> {
    attempt(db, &student.id).await?;
    let state = consume(db, student, CONFIRM, &origin.value).await?;
    let stored = ceremony::verify(
        &student.id,
        origin,
        &state["challenge"],
        credential,
        &state["stored"],
    )?;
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
