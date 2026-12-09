use serde_json::{Value, json};

use crate::services::accounts::session::{ACTIVE, Identity};
use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

pub(crate) async fn rename(
    db: &Db,
    owner: &Identity,
    name: Option<&str>,
) -> Result<Option<Value>> {
    let query = format!(
        "UPDATE student_users SET username=?3
         WHERE id=(SELECT u.id {ACTIVE} AND s.level='full')
           AND NOT EXISTS (
               SELECT 1 FROM student_users other
               WHERE other.username=?3 AND other.id<>student_users.id
           )
         RETURNING username"
    );
    let args = [
        json!(owner.token_hash),
        json!(owner.email_override),
        json!(name),
    ];

    db.one(&query, &args).await
}
