use serde_json::Value;

use atlas_infrastructure::data::store::{Filter, Store};
use atlas_interface::response::Failure;

pub(crate) async fn roster(db: &Store) -> Result<Vec<Value>, Failure> {
    db.rows("SELECT slug,name,short_name FROM institutions", &[])
        .await
}

pub(crate) fn institutions(filter: &mut Filter, boards: &[&str]) {
    if !boards.is_empty() {
        filter.bind(
            "id IN (SELECT examId FROM atlas_exam_board
                WHERE board IN (SELECT value FROM json_each(?)))",
            &serde_json::to_string(boards).unwrap(),
        );
    }
}
