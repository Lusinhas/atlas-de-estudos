mod code;
mod login;
mod secret;

use serde_json::{Value, json};

use crate::features::student::session::Identity;
use crate::platform::store::Db;
use crate::transport::response::{Failure, Result};

use super::store::{activate, attempt, consume, save};

#[cfg(all(test, not(target_arch = "wasm32")))]
pub(super) use login::CLAIM_TICK;
pub(super) use login::login;

const ENROLL: &str = "totp-enroll";

pub(super) async fn start(
    env: &worker::Env,
    db: &Db,
    student: &Identity,
    origin: &str,
) -> Result<Value> {
    if super::methods(db, &student.id).await?.contains(&"totp") {
        return Err(Failure::conflict());
    }

    let secret = secret::bytes(20);
    let encrypted = secret::seal(env, &student.id, &secret)?;
    let (key, uri) = code::setup(&secret, &student.email)?;

    save(db, student, ENROLL, origin, json!({ "secret": encrypted })).await?;
    Ok(json!({ "secret": key, "uri": uri }))
}

pub(super) async fn finish(
    env: &worker::Env,
    db: &Db,
    student: &Identity,
    origin: &str,
    code: &str,
) -> Result<()> {
    attempt(db, &student.id).await?;
    let state = consume(db, student, ENROLL, origin).await?;
    let encrypted = state["secret"].as_str().ok_or_else(Failure::denied)?;
    let tick = verify(env, db, student, encrypted, code).await?;
    let write = db.sql(
        "INSERT INTO student_totp(student_id,encrypted_secret,last_tick) VALUES(?,?,?)",
        &[json!(student.id), json!(encrypted), json!(tick)],
    )?;

    activate(db, student, vec![write]).await
}

async fn verify(
    env: &worker::Env,
    db: &Db,
    student: &Identity,
    encrypted: &str,
    code: &str,
) -> Result<u64> {
    let secret = secret::open(env, &student.id, encrypted)?;
    let now = db
        .one("SELECT unixepoch() AS now", &[])
        .await?
        .and_then(|row| row["now"].as_u64())
        .ok_or_else(Failure::denied)?;

    code::timestep(&secret, code, now)
}
