use serde_json::json;

use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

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

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use rusqlite::params;

    use super::{PURGE, SETTLE, WIPE};
    use crate::queries::fixture::read;
    use crate::queries::notebook::records::{
        harness::{DAY, database, note, purged, save, usage},
        statements::{ENSURE, changes},
    };
    use crate::services::notebook::sync::pull::current;

    #[test]
    fn erasing_leaves_tombstones_after_the_last_cursor() {
        let mut db = database();
        save(
            &mut db,
            "ana",
            &[note("a", 0, Some("um")), note("b", 0, Some("dois"))],
        )
        .unwrap();

        db.execute(ENSURE, ["ana"]).unwrap();
        db.execute(WIPE, params!["ana", 5_000_i64]).unwrap();
        let cursor: i64 = db.query_row(SETTLE, ["ana"], |row| row.get(0)).unwrap();
        let rows = read(&db, &changes(), params!["ana", 2, 100]).unwrap();

        assert_eq!(cursor, 4);
        assert_eq!(rows.len(), 2);
        assert!(
            rows.iter()
                .all(|row| row["deleted"] == 1 && row["payload"].is_null())
        );
        assert!(rows.iter().all(|row| row["version"] == 2));
        assert_eq!(usage(&db, "ana"), [4, 0, 0, 2]);
    }

    #[test]
    fn old_tombstones_expire_and_account_removal_cascades() {
        let mut db = database();
        save(
            &mut db,
            "ana",
            &[note("a", 0, None), note("b", 0, Some("dois"))],
        )
        .unwrap();
        save(&mut db, "bia", &[note("c", 0, Some("tres"))]).unwrap();

        db.execute(PURGE, [1_000 + 91 * DAY]).unwrap();

        assert_eq!(
            read(&db, &changes(), params!["ana", 0, 100]).unwrap().len(),
            1
        );
        assert_eq!(usage(&db, "ana")[3], 1);
        assert_eq!(purged(&db, "ana"), 1);
        assert_eq!(purged(&db, "bia"), 0);

        db.execute("DELETE FROM student_users WHERE id='ana'", [])
            .unwrap();
        let left: i64 = db
            .query_row(
                "SELECT (SELECT count(*) FROM student_notebook WHERE student_id='ana')
                    + (SELECT count(*) FROM student_notebook_usage WHERE student_id='ana')",
                [],
                |row| row.get(0),
            )
            .unwrap();

        assert_eq!(left, 0);
        assert_eq!(
            read(&db, &changes(), params!["bia", 0, 100]).unwrap().len(),
            1
        );
    }

    #[test]
    fn cursors_before_the_last_purged_deletion_must_reset() {
        let mut db = database();
        let notes = [
            note("a", 0, None),
            note("b", 0, Some("dois")),
            note("c", 0, None),
        ];
        save(&mut db, "ana", &notes).unwrap();

        db.execute(PURGE, [1_000 + 91 * DAY]).unwrap();
        let mark = purged(&db, "ana");
        let expired = current(2, mark).unwrap_err();

        assert_eq!(mark, 3);
        assert_eq!((expired.0, expired.1), (409, "CURSOR_EXPIRED"));
        assert!(current(0, mark).is_ok());
        assert!(current(3, mark).is_ok());
        assert!(current(9, mark).is_ok());
    }
}
