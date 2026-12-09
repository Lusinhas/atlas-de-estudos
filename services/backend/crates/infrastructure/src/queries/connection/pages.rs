use serde_json::{Value, json};

use super::Store;
use crate::queries::Filter;
use atlas_interface::models::Failure;

impl Store {
    pub async fn list(
        &self,
        table: &str,
        filter: &Filter,
        order: &str,
        (page, size): (u32, u32),
    ) -> Result<Value, Failure> {
        let selection = format!("FROM {table} WHERE {}", filter.condition());
        let offset = (page - 1) * size;
        let count = format!("SELECT count(*) AS n {selection}");
        let sql = format!(
            "SELECT * {selection} ORDER BY {order} LIMIT {size} OFFSET {offset}"
        );
        self.page(&count, &sql, filter, (page, size)).await
    }

    pub async fn page(
        &self,
        count: &str,
        sql: &str,
        filter: &Filter,
        (page, size): (u32, u32),
    ) -> Result<Value, Failure> {
        let args = filter.bindings();

        let [counts, items] = self.batch([(count, &args), (sql, &args)]).await?;

        Ok(json!({
            "items": items,
            "total": counts[0]["n"],
            "page": page,
            "pageSize": size
        }))
    }
}
