use serde::Deserialize;
use serde_json::{Value, json};
use worker::{D1Database, D1PreparedStatement, Error, Result, wasm_bindgen::JsValue};

#[derive(Deserialize)]
struct JsonRow {
    data: String,
}

pub type Params = Vec<JsValue>;

pub fn text(value: &str) -> JsValue {
    JsValue::from_str(value)
}

pub fn int(value: u32) -> JsValue {
    JsValue::from_f64(f64::from(value))
}

fn statement(
    db: &D1Database,
    sql: &str,
    args: &[JsValue],
) -> Result<D1PreparedStatement> {
    let prepared = db.prepare(sql);

    if args.is_empty() {
        Ok(prepared)
    } else {
        prepared.bind(args)
    }
}

fn decode(row: JsonRow) -> Result<Value> {
    serde_json::from_str(&row.data).map_err(|error| Error::RustError(error.to_string()))
}

pub async fn rows(db: &D1Database, sql: &str, args: &[JsValue]) -> Result<Vec<Value>> {
    statement(db, sql, args)?
        .all()
        .await?
        .results::<JsonRow>()?
        .into_iter()
        .map(decode)
        .collect()
}

pub async fn one(
    db: &D1Database,
    sql: &str,
    args: &[JsValue],
) -> Result<Option<Value>> {
    statement(db, sql, args)?
        .first::<JsonRow>(None)
        .await?
        .map(decode)
        .transpose()
}

pub async fn value(db: &D1Database, sql: &str, args: &[JsValue]) -> Result<Value> {
    Ok(one(db, sql, args).await?.unwrap_or(Value::Null))
}

pub async fn page(
    db: &D1Database,
    items: &str,
    count: &str,
    args: &[JsValue],
    page: u32,
    page_size: u32,
) -> Result<Value> {
    let mut page_args = args.to_vec();
    page_args.extend([int(page_size), int((page - 1) * page_size)]);
    let batch = db
        .batch(vec![
            statement(db, items, &page_args)?,
            statement(db, count, args)?,
        ])
        .await?;
    let items: Vec<Value> = batch[0]
        .results::<JsonRow>()?
        .into_iter()
        .map(decode)
        .collect::<Result<_>>()?;
    let total = batch[1]
        .results::<JsonRow>()?
        .pop()
        .map(decode)
        .transpose()?;

    Ok(
        json!({"items":items,"total":total.unwrap_or(json!(0)),"page":page,"pageSize":page_size}),
    )
}
