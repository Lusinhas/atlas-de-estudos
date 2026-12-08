use serde_json::Value;

use super::decode;
use crate::platform::replica::Link;
use crate::transport::response::Failure;

pub struct Store(Link);

impl Store {
    pub fn open(env: &worker::Env) -> Result<Self, Failure> {
        Ok(Self(Link::open(env)?))
    }

    fn prepare(
        &self,
        sql: &str,
        args: &[&str],
    ) -> Result<worker::D1PreparedStatement, Failure> {
        let bindings: Vec<_> = args
            .iter()
            .map(|s| worker::wasm_bindgen::JsValue::from_str(s))
            .collect();

        Ok(self.0.prepare(sql).bind(&bindings)?)
    }

    pub async fn rows(&self, sql: &str, args: &[&str]) -> Result<Vec<Value>, Failure> {
        let result = self.prepare(sql, args)?.all().await?;
        Ok(result.results::<Value>()?.into_iter().map(decode).collect())
    }

    pub async fn one(&self, sql: &str, args: &[&str]) -> Result<Value, Failure> {
        self.rows(sql, args)
            .await?
            .into_iter()
            .next()
            .ok_or_else(Failure::missing)
    }

    pub async fn batch<const N: usize>(
        &self,
        commands: [(&str, &[&str]); N],
    ) -> Result<[Vec<Value>; N], Failure> {
        let mut statements = Vec::with_capacity(N);

        for (sql, bindings) in commands {
            statements.push(self.prepare(sql, bindings)?);
        }

        let pages = read_batch(&self.0, statements).await?;
        Ok(pages.map(|rows| rows.into_iter().map(decode).collect()))
    }

    pub(crate) async fn many(
        &self,
        commands: Vec<(&str, &[&str])>,
    ) -> Result<Vec<Vec<Value>>, Failure> {
        let statements = commands
            .into_iter()
            .map(|(sql, bindings)| self.prepare(sql, bindings))
            .collect::<Result<Vec<_>, _>>()?;
        let results = self.0.batch(statements).await?;

        results
            .into_iter()
            .map(|result| {
                Ok(result.results::<Value>()?.into_iter().map(decode).collect())
            })
            .collect()
    }

    pub async fn list(
        &self,
        table: &str,
        filter: &super::Filter,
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

    pub(crate) async fn page(
        &self,
        count: &str,
        sql: &str,
        filter: &super::Filter,
        (page, size): (u32, u32),
    ) -> Result<Value, Failure> {
        let args = filter.bindings();

        let [counts, items] = self.batch([(count, &args), (sql, &args)]).await?;

        Ok(serde_json::json!({
            "items": items,
            "total": counts[0]["n"],
            "page": page,
            "pageSize": size
        }))
    }
}

pub(super) async fn read_batch<const N: usize>(
    db: &Link,
    statements: Vec<worker::D1PreparedStatement>,
) -> worker::Result<[Vec<Value>; N]> {
    let results = db.batch(statements).await?;
    let pages = results
        .into_iter()
        .map(|result| result.results())
        .collect::<worker::Result<Vec<_>>>()?;

    pages
        .try_into()
        .map_err(|_| worker::Error::from("D1 batch result count mismatch"))
}
