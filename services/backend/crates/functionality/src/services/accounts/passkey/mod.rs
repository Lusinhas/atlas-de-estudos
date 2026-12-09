mod enrollment;
mod login;
pub(crate) mod origin;

use serde_json::{Value, json};

use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub(crate) use enrollment::{confirm, finish, start};
pub(crate) use login::{finish as verify_login, start as start_login};

const MAX_KEYS: usize = 10;

pub(crate) async fn credentials(db: &Db, student_id: &str) -> Result<Vec<Value>> {
    db.rows(
        "SELECT id FROM student_passkeys WHERE student_id=? ORDER BY id",
        &[json!(student_id)],
    )
    .await
}
