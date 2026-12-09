mod code;
mod login;
mod secret;

use serde_json::{Value, json};

use crate::services::accounts::session::Identity;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

use crate::queries::accounts::factors::{activate, attempt, consume, save};

pub(crate) use code::valid_input;
pub(crate) use login::CLAIM_TICK;
pub(crate) use login::login;

const ENROLL: &str = "totp-enroll";

pub(crate) async fn start(
    env: &worker::Env,
    db: &Db,
    student: &Identity,
    origin: &str,
) -> Result<Value> {
    if crate::queries::accounts::factors::methods(db, &student.id)
        .await?
        .contains(&"totp")
    {
        return Err(Failure::conflict());
    }

    let secret = secret::bytes(20);
    let encrypted = secret::seal(env, &student.id, &secret)?;
    let (key, uri) = code::setup(&secret, &student.email)?;

    save(db, student, ENROLL, origin, json!({ "secret": encrypted })).await?;
    Ok(json!({ "secret": key, "uri": uri }))
}

pub(crate) async fn finish(
    env: &worker::Env,
    db: &Db,
    student: &Identity,
    origin: &str,
    code: &str,
) -> Result<()> {
    attempt(db, &student.id).await?;
    let state = consume(db, student, ENROLL, origin).await?;
    let encrypted = state["secret"].as_str().ok_or_else(Failure::denied)?;
    let tick = verify(env, db, &student.id, encrypted, code).await?;
    let write = db.sql(
        "INSERT INTO student_totp(student_id,encrypted_secret,last_tick)
         SELECT ?1,?2,?3 WHERE abs(unixepoch()/30-?3)<=1",
        &[json!(student.id), json!(encrypted), json!(tick)],
    )?;

    let enrolled = db.guard("SELECT 1 WHERE changes()=1", &[])?;
    activate(db, student, vec![write, enrolled]).await
}

pub(crate) async fn verify(
    env: &worker::Env,
    db: &Db,
    student: &str,
    encrypted: &str,
    code: &str,
) -> Result<u64> {
    let secret = secret::open(env, student, encrypted)?;
    let now = db
        .one("SELECT unixepoch() AS now", &[])
        .await?
        .and_then(|row| row["now"].as_u64())
        .ok_or_else(Failure::denied)?;

    code::timestep(&secret, code, now)
}
