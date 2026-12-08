use serde_json::{Value, json};

use super::{QUOTA_BYTES, QUOTA_RECORDS, QUOTA_ROWS};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

const RETENTION: u64 = 90 * 86_400_000;

const MOMENT: &str =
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

pub(crate) struct Store<'a> {
    db: &'a Db,
    student: Value,
}

impl<'a> Store<'a> {
    pub(crate) fn new(db: &'a Db, student: &str) -> Self {
        Self {
            db,
            student: json!(student),
        }
    }

    pub(crate) async fn changes(
        &self,
        after: u64,
        limit: usize,
    ) -> Result<(Vec<Value>, u64)> {
        let args = [self.student.clone(), json!(after), json!(limit)];
        let statements = vec![
            self.db.sql(MARK, std::slice::from_ref(&self.student))?,
            self.db.sql(&changes(), &args)?,
        ];

        let results = self.db.0.batch(statements).await?;
        let [marks, rows] = <[_; 2]>::try_from(results)
            .map_err(|_| worker::Error::from("D1 batch result count mismatch"))?;
        let marks: Vec<Value> = marks.results()?;
        let rows = rows.results()?;
        let purged = marks.first().and_then(|row| row["purged"].as_u64());

        Ok((rows, purged.unwrap_or_default()))
    }

    pub(crate) async fn save(&self, items: &[Value], now: u64) -> Result<Vec<Value>> {
        let ids: Vec<_> = items.iter().map(|item| item["id"].clone()).collect();
        let ids = json!(Value::Array(ids).to_string());
        let batch = json!(Value::Array(items.to_vec()).to_string());
        let count = json!(items.len());
        let student = self.student.clone();
        let quota = [
            student.clone(),
            json!(QUOTA_BYTES),
            json!(QUOTA_RECORDS),
            json!(QUOTA_ROWS),
        ];
        let statements = vec![
            self.db.sql(ENSURE, std::slice::from_ref(&student))?,
            self.db.sql(SAVE, &[student.clone(), batch, json!(now)])?,
            self.db.guard(ROOM, &quota)?,
            self.db.sql(ADVANCE, &[student.clone(), count.clone()])?,
            self.db.sql(&written(), &[student, ids, count])?,
        ];

        let results = self.db.0.batch(statements).await.map_err(rejected)?;
        let rows = results.last().map(|result| result.results()).transpose()?;

        Ok(rows.unwrap_or_default())
    }

    pub(crate) async fn erase(&self, now: u64) -> Result<Option<u64>> {
        let statements = vec![
            self.db.sql(ENSURE, std::slice::from_ref(&self.student))?,
            self.db.sql(WIPE, &[self.student.clone(), json!(now)])?,
            self.db.sql(SETTLE, std::slice::from_ref(&self.student))?,
        ];

        let results = self.db.0.batch(statements).await?;
        let rows: Vec<Value> = match results.last() {
            Some(result) => result.results()?,
            None => Vec::new(),
        };

        Ok(rows.first().and_then(|row| row["seq"].as_u64()))
    }
}

pub async fn purge(db: &Db, now: u64) -> Result<()> {
    db.run(PURGE, &[json!(now.saturating_sub(RETENTION))]).await
}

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

fn rejected(error: worker::Error) -> Failure {
    if error
        .to_string()
        .to_ascii_lowercase()
        .contains("malformed json")
    {
        return Failure(
            413,
            "NOTEBOOK_FULL",
            "O caderno atingiu o limite de armazenamento da conta.",
        );
    }

    error.into()
}
