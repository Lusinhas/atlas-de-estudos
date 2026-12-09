use serde_json::Value;

use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

pub(crate) async fn mime(db: &Db, id: &Value) -> Result<Option<Value>> {
    db.one(
        "SELECT mime FROM assets WHERE id=?",
        std::slice::from_ref(id),
    )
    .await
}
