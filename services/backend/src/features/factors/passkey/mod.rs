mod bridge;
mod enrollment;
mod login;

use serde_json::{Value, json};

use crate::platform::store::Db;
use crate::transport::response::{Failure, Result};

use super::http::Origin;
use bridge::{Ceremony, run};

pub(super) use enrollment::{confirm, finish, start};
pub(super) use login::{finish as verify_login, start as start_login};

const MAX_KEYS: usize = 10;

pub(super) async fn credentials(db: &Db, student_id: &str) -> Result<Vec<Value>> {
    db.rows(
        "SELECT id FROM student_passkeys WHERE student_id=? ORDER BY id",
        &[json!(student_id)],
    )
    .await
}

pub(super) async fn assertion(
    student: &str,
    origin: &Origin,
    challenge: &Value,
    credential: &Value,
    stored: &Value,
) -> Result<u64> {
    if credential["id"] != stored["id"] {
        return Err(Failure::denied());
    }

    run(
        Ceremony::VerifyAssertion,
        json!({
            "student": student,
            "rp": origin.rp,
            "origin": origin.value,
            "challenge": challenge,
            "credential": credential,
            "stored": stored,
        }),
    )
    .await?
    .as_u64()
    .ok_or_else(Failure::denied)
}

pub(super) async fn options(origin: &Origin, credentials: Value) -> Result<Value> {
    run(
        Ceremony::GetOptions,
        json!({
            "rp": origin.rp,
            "credentials": credentials,
        }),
    )
    .await
}
