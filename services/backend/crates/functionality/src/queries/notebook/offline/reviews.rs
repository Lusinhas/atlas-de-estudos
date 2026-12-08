use serde_json::Value;

use atlas_infrastructure::data::store::Store;
use atlas_interface::response::Failure;

const CANDIDATES: &str = "SELECT q.id,q.title,s.slug skill,s.name skillTitle
        FROM atlas_question q JOIN subjects s ON s.slug=q._topic OR s.slug=q._subject
        JOIN atlas_simulation v ON v.id=q.id WHERE s.slug IN ('fracoes','porcentagem')
        AND (?1='' OR s.slug IN (SELECT _topic FROM atlas_question WHERE id=?1
            UNION SELECT _subject FROM atlas_question WHERE id=?1)) ORDER BY q.id";

pub(crate) async fn candidates(db: &Store, id: &str) -> Result<Vec<Value>, Failure> {
    db.rows(CANDIDATES, &[id]).await
}
