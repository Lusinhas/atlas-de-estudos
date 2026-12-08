use serde_json::{Value, json};
use std::collections::BTreeMap;
use worker::Env;

use crate::models::editor::archive::Table;
use crate::queries::editor::archive::export;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

pub(crate) struct Bundle {
    pub(crate) rows: Vec<u8>,
    pub(crate) media: BTreeMap<String, Vec<u8>>,
}

pub(crate) async fn bundle(
    env: &Env,
    db: &Db,
    t: Table,
    count: usize,
    start: u32,
) -> Result<Bundle> {
    let args = [json!(count), json!(start)];

    if db.one(&export::sizes(t), &args).await?.unwrap()["n"]
        .as_u64()
        .unwrap_or(0)
        > 24 * 1024 * 1024
    {
        return Err(Failure::large());
    }

    let rows = db.rows(&export::rows(t), &args).await?;

    if rows.len() != count {
        return Err(Failure::input());
    }

    collect(env, &rows).await
}

async fn collect(env: &Env, rows: &[Value]) -> Result<Bundle> {
    let mut media = BTreeMap::new();
    let mut contents = vec![];

    for r in rows {
        let text = r["data"].as_str().ok_or_else(Failure::conflict)?;

        contents.push(text);

        if let Some(key) = r["physical"].as_str() {
            let (path, bytes) = object(env, text, key).await?;

            media.insert(path, bytes);
        }
    }

    Ok(Bundle {
        rows: format!("[{}]", contents.join(",")).into_bytes(),
        media,
    })
}

async fn object(env: &Env, text: &str, key: &str) -> Result<(String, Vec<u8>)> {
    let row: Value = serde_json::from_str(text).map_err(|_| Failure::input())?;
    let obj = env
        .bucket("MEDIA")?
        .get(key)
        .execute()
        .await?
        .ok_or_else(Failure::missing)?;

    if Some(obj.size() as u64) != row["bytes"].as_u64() {
        return Err(Failure::conflict());
    }

    let bytes = obj.body().ok_or_else(Failure::missing)?.bytes().await?;

    Ok((row["path"].as_str().unwrap().into(), bytes))
}
