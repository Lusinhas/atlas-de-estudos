use serde_json::Value;

use crate::platform::store::{Filter, Store};
use crate::transport::response::Failure;

pub(crate) struct Shelf {
    sql: String,
    args: Vec<String>,
}

impl Shelf {
    pub(crate) fn new(
        shown: bool,
        table: &str,
        filter: &Filter,
        order: &str,
        limit: u32,
    ) -> Self {
        if !shown {
            return Self {
                sql: "SELECT 1 WHERE 0".into(),
                args: Vec::new(),
            };
        }

        let sql = format!(
            "WITH selected AS MATERIALIZED (
                SELECT id AS selectedId
                FROM {table}
                WHERE {}
                ORDER BY {order}
                LIMIT {limit}
            )
            SELECT q.*
            FROM selected s
            CROSS JOIN {table} q ON q.id = s.selectedId
            ORDER BY {order}",
            filter.condition()
        );
        let args = filter.bindings().into_iter().map(str::to_owned).collect();

        Self { sql, args }
    }

    pub(crate) async fn fetch<const N: usize, const M: usize>(
        db: &Store,
        shelves: [Shelf; N],
        extra: Option<&str>,
    ) -> Result<[Vec<Value>; M], Failure> {
        let bindings: Vec<Vec<&str>> = shelves
            .iter()
            .map(|shelf| shelf.args.iter().map(String::as_str).collect())
            .collect();
        let mut commands: Vec<(&str, &[&str])> = shelves
            .iter()
            .zip(&bindings)
            .map(|(shelf, args)| (shelf.sql.as_str(), args.as_slice()))
            .collect();

        commands.extend(extra.map(|sql| (sql, &[][..])));

        let pages = db.many(commands).await?;

        pages
            .try_into()
            .map_err(|_| worker::Error::from("D1 batch result count mismatch").into())
    }
}
