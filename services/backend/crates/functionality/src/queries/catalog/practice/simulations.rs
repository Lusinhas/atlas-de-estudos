use serde_json::{Value, json};

use atlas_infrastructure::data::store::{Filter, Store};
use atlas_interface::{params::Params, response::Failure};

pub(crate) async fn draw(
    db: &Store,
    p: &Params,
    count: u32,
) -> Result<Vec<Value>, Failure> {
    let mut filter = Filter::default();
    filter.options(p, "institution", "_board");
    filter.options(p, "subject", "subjectSlug");

    let sql = format!(
        "SELECT * FROM atlas_simulation WHERE {} ORDER BY random() LIMIT {count}",
        filter.condition()
    );

    db.rows(&sql, &filter.bindings()).await
}

pub(crate) async fn revision(db: &Store, id: &str) -> Result<Value, Failure> {
    db.one("SELECT revision FROM atlas_simulation WHERE id=?", &[id])
        .await
}

pub(crate) async fn keys(db: &Store, ids: &[&str]) -> Result<Vec<Value>, Failure> {
    db.rows(
        "SELECT id, revision, _answer AS answer
             FROM atlas_simulation
             WHERE id IN (SELECT value FROM json_each(?))",
        &[&json!(ids).to_string()],
    )
    .await
}
