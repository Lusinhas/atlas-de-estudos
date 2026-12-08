mod enrollment;
mod login;

use serde_json::{Value, json};

use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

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
