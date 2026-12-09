use serde_json::Value;

use atlas_infrastructure::queries::Store;
use atlas_interface::models::Failure;

const LIST: &str = "SELECT * FROM atlas_offline ORDER BY readingMinutes,title";

const EXAMPLES: &str = "SELECT json_extract(_study,'$.bankExamples') AS \"@items\"
        FROM atlas_offline WHERE id=?";

pub(crate) async fn list(db: &Store) -> Result<Vec<Value>, Failure> {
    db.rows(LIST, &[]).await
}

pub(crate) async fn examples(db: &Store, id: &str) -> Result<Value, Failure> {
    db.one(EXAMPLES, &[id]).await
}
