use serde_json::Value;
use worker::{D1PreparedStatement, wasm_bindgen::JsValue};

use crate::platform::replica::Link;
use crate::transport::response::{Failure, Result};

pub struct Db(pub Link);

impl Db {
    pub fn open(env: &worker::Env) -> Result<Self> {
        Ok(Self(Link::open(env)?))
    }

    pub fn sql(&self, query: &str, args: &[Value]) -> Result<D1PreparedStatement> {
        let values = args.iter().map(parameter).collect::<Vec<_>>();
        Ok(self.0.prepare(query).bind(&values)?)
    }

    pub async fn rows(&self, query: &str, args: &[Value]) -> Result<Vec<Value>> {
        Ok(self.sql(query, args)?.all().await?.results()?)
    }

    pub async fn counted_page(
        &self,
        source: &str,
        filters: &[Value],
        select: &str,
        paging: &[Value],
    ) -> Result<(u64, Vec<Value>)> {
        let count = self.sql(&format!("SELECT count(*) AS total {source}"), filters)?;
        let items = self.sql(select, &[filters, paging].concat())?;
        let [counts, items] =
            super::database::read_batch(&self.0, vec![count, items]).await?;
        let total = counts
            .first()
            .and_then(|row| row["total"].as_u64())
            .ok_or_else(|| worker::Error::from("D1 count result missing"))?;

        Ok((total, items))
    }

    pub async fn one(&self, query: &str, args: &[Value]) -> Result<Option<Value>> {
        Ok(self.sql(query, args)?.first(None).await?)
    }

    pub async fn run(&self, query: &str, args: &[Value]) -> Result<()> {
        self.sql(query, args)?.run().await?;
        Ok(())
    }

    pub async fn commit(&self, statements: Vec<D1PreparedStatement>) -> Result<()> {
        if let Err(err) = self.0.batch(statements).await {
            let reason = err.to_string().to_ascii_lowercase();

            if reason.contains("last_admin") {
                return Err(Failure(
                    409,
                    "LAST_ADMIN",
                    "Mantenha pelo menos um administrador ativo.",
                ));
            }

            if ["constraint", "malformed json"]
                .iter()
                .any(|s| reason.contains(s))
            {
                return Err(Failure::conflict());
            }

            return Err(err.into());
        }

        Ok(())
    }

    pub fn guard(&self, query: &str, args: &[Value]) -> Result<D1PreparedStatement> {
        self.sql(
            &format!("SELECT CASE WHEN EXISTS ({query}) THEN 1 ELSE json('') END"),
            args,
        )
    }
}

fn parameter(value: &Value) -> JsValue {
    match value {
        Value::Null => JsValue::NULL,
        Value::Number(n) => JsValue::from_f64(n.as_f64().unwrap_or(0.0)),
        Value::Bool(b) => JsValue::from_f64(f64::from(*b)),
        Value::String(s) => JsValue::from_str(s),
        structure => JsValue::from_str(&structure.to_string()),
    }
}
