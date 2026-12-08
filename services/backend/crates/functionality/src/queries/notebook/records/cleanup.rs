use serde_json::json;

use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

const RETENTION: u64 = 90 * 86_400_000;

pub(crate) const WIPE: &str = "UPDATE student_notebook
    SET deleted = 1,
        payload = NULL,
        size = 0,
        version = version + 1,
        updated_at = ?2,
        seq = (SELECT seq FROM student_notebook_usage WHERE student_id = ?1) + w.n
    FROM (
        SELECT record_id, row_number() OVER (ORDER BY seq) AS n
        FROM student_notebook
        WHERE student_id = ?1 AND deleted = 0
    ) AS w
    WHERE student_notebook.student_id = ?1
        AND student_notebook.record_id = w.record_id";

pub(crate) const SETTLE: &str = "UPDATE student_notebook_usage
    SET seq = max(seq, coalesce(
        (SELECT max(seq) FROM student_notebook WHERE student_id = ?1), 0))
    WHERE student_id = ?1
    RETURNING seq";

pub(crate) const MARK: &str = "SELECT coalesce(
    (SELECT purged FROM student_notebook_usage WHERE student_id = ?1), 0) AS purged";

pub(crate) const PURGE: &str = "DELETE FROM student_notebook
    WHERE rowid IN (
        SELECT rowid FROM student_notebook
        WHERE deleted = 1 AND updated_at < ?1
        LIMIT 500
    )";

pub async fn purge(db: &Db, now: u64) -> Result<()> {
    db.run(PURGE, &[json!(now.saturating_sub(RETENTION))]).await
}
