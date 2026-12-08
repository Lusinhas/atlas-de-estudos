use serde_json::{Value, json};

use super::cleanup::{MARK, SETTLE, WIPE};
use super::statements::{ADVANCE, ENSURE, ROOM, SAVE, changes, written};
use crate::models::notebook::{QUOTA_BYTES, QUOTA_RECORDS, QUOTA_ROWS};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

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
