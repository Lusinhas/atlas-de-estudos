pub(crate) const MOMENT: &str =
    "strftime('%Y-%m-%dT%H:%M:%fZ', n.updated_at / 1000.0, 'unixepoch')";

pub(crate) const ENSURE: &str = "INSERT INTO student_notebook_usage(student_id)
    VALUES (?1)
    ON CONFLICT(student_id) DO NOTHING";

pub(crate) const SAVE: &str = "INSERT INTO student_notebook
        (student_id, record_id, collection, payload, size, version, seq,
         updated_at, deleted)
    SELECT ?1,
        json_extract(j.value, '$.id'),
        json_extract(j.value, '$.collection'),
        json_extract(j.value, '$.payload'),
        json_extract(j.value, '$.size'),
        json_extract(j.value, '$.base') + 1,
        (SELECT seq FROM student_notebook_usage WHERE student_id = ?1) + 1 + j.key,
        ?3,
        json_extract(j.value, '$.deleted')
    FROM json_each(?2) AS j
    WHERE true
    ON CONFLICT(student_id, record_id) DO UPDATE SET
        collection = excluded.collection,
        payload = excluded.payload,
        size = excluded.size,
        version = excluded.version,
        seq = excluded.seq,
        updated_at = excluded.updated_at,
        deleted = excluded.deleted
    WHERE student_notebook.version = excluded.version - 1
        AND student_notebook.collection = excluded.collection";

pub(crate) const ROOM: &str = "SELECT 1 FROM student_notebook_usage
    WHERE student_id = ?1 AND bytes <= ?2 AND records <= ?3 AND rows <= ?4";

pub(crate) const ADVANCE: &str = "UPDATE student_notebook_usage
    SET seq = seq + ?2
    WHERE student_id = ?1";

pub(crate) fn changes() -> String {
    format!(
        "SELECT n.record_id AS id, n.collection, n.payload, n.version, n.seq,
            n.deleted, {MOMENT} AS updatedAt
        FROM student_notebook AS n
        WHERE n.student_id = ?1 AND n.seq > ?2
        ORDER BY n.seq
        LIMIT ?3"
    )
}

pub(crate) fn written() -> String {
    format!(
        "SELECT n.record_id AS id, n.collection, n.payload, n.version, n.seq,
            n.deleted, {MOMENT} AS updatedAt, n.seq > u.seq - ?3 AS written
        FROM json_each(?2) AS j
        JOIN student_notebook AS n ON n.student_id = ?1 AND n.record_id = j.value
        JOIN student_notebook_usage AS u ON u.student_id = ?1
        ORDER BY j.key"
    )
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use rusqlite::params;
    use serde_json::json;

    use super::changes;
    use crate::models::notebook::QUOTA_BYTES;
    use crate::queries::fixture::read;
    use crate::queries::notebook::records::harness::{database, note, save, usage};

    #[test]
    fn saving_assigns_versions_and_a_growing_cursor() {
        let mut db = database();
        let first = save(
            &mut db,
            "ana",
            &[note("a", 0, Some("um")), note("b", 0, None)],
        );
        let rows = first.unwrap();

        assert_eq!(rows[0]["written"], 1);
        assert_eq!(
            (rows[0]["version"].clone(), rows[0]["seq"].clone()),
            (json!(1), json!(1))
        );
        assert_eq!(
            (rows[1]["deleted"].clone(), rows[1]["seq"].clone()),
            (json!(1), json!(2))
        );
        assert_eq!(rows[0]["updatedAt"], "1970-01-01T00:00:01.000Z");

        let size = rows[0]["payload"].as_str().unwrap().len() as i64;

        assert_eq!(usage(&db, "ana"), [2, size, 1, 2]);

        let rows = save(&mut db, "ana", &[note("a", 1, Some("dois"))]).unwrap();

        assert_eq!(
            (rows[0]["version"].clone(), rows[0]["seq"].clone()),
            (json!(2), json!(3))
        );
        assert_eq!(usage(&db, "ana")[0], 3);
    }

    #[test]
    fn stale_versions_and_other_collections_keep_the_stored_record() {
        let mut db = database();
        save(&mut db, "ana", &[note("a", 0, Some("um"))]).unwrap();

        let stale = save(&mut db, "ana", &[note("a", 0, Some("outro"))]).unwrap();
        let mut moved = note("a", 1, Some("outro"));
        moved.collection = "progress".into();
        let crossed = save(&mut db, "ana", &[moved]).unwrap();

        for rows in [stale, crossed] {
            assert_eq!(rows[0]["written"], 0);
            assert_eq!(rows[0]["version"], 1);
            assert_eq!(rows[0]["collection"], "note");
        }
    }

    #[test]
    fn each_account_reads_only_its_own_records() {
        let mut db = database();
        save(&mut db, "ana", &[note("a", 0, Some("ana"))]).unwrap();
        save(
            &mut db,
            "bia",
            &[note("a", 0, Some("bia")), note("c", 0, Some("c"))],
        )
        .unwrap();

        let ana = read(&db, &changes(), params!["ana", 0, 100]).unwrap();
        let bia = read(&db, &changes(), params!["bia", 1, 100]).unwrap();

        assert_eq!(ana.len(), 1);
        assert_eq!(bia.len(), 1);
        assert_eq!(bia[0]["id"], "c");
    }

    #[test]
    fn the_account_quota_rolls_back_the_whole_batch() {
        let mut db = database();
        save(&mut db, "ana", &[note("a", 0, Some("um"))]).unwrap();
        db.execute(
            "UPDATE student_notebook_usage SET bytes=? WHERE student_id='ana'",
            [QUOTA_BYTES as i64],
        )
        .unwrap();

        let refused = save(&mut db, "ana", &[note("b", 0, Some("dois"))]).unwrap_err();

        assert!(
            refused
                .to_string()
                .to_lowercase()
                .contains("malformed json")
        );
        assert_eq!(usage(&db, "ana")[0], 1);
        assert_eq!(
            read(&db, &changes(), params!["ana", 0, 100]).unwrap().len(),
            1
        );
    }
}
