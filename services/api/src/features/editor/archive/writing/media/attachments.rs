use std::collections::HashSet;

use serde_json::Value;
use worker::{Env, Error};

use super::super::super::format::Entries;
use super::super::database::Rejected;
use super::super::package::SectionRows;
use super::existing::{Current, existing};
use super::shape::description;
use super::storage::put;

pub async fn stage(
    env: &Env,
    sections: &mut SectionRows,
    files: &Entries,
) -> Result<(), Rejected> {
    let Some((_, rows)) = sections
        .iter_mut()
        .find(|(section, _)| section.name == "assets")
    else {
        return Ok(());
    };
    if rows.len() > 12 {
        return Err(Rejected::Large);
    }

    let mut keys = HashSet::new();
    let mut ids = HashSet::new();
    let mut accepted = Vec::new();
    let db = env.d1("DB").map_err(map)?;
    let store = env.bucket("MEDIA").map_err(map)?;

    for mut row in std::mem::take(rows) {
        let asset = description(&row, files)?;
        if !keys.insert(asset.key.clone()) || !ids.insert(asset.id.clone()) {
            return Err(Rejected::Invalid);
        }

        let location = match existing(&db, &store, &asset).await? {
            Current::Matching => continue,
            Current::Missing => put(env, &db, &store, &asset).await?,
        };
        row.insert("key".into(), Value::String(asset.key));
        row.insert("id".into(), Value::String(asset.id));
        row.insert("object_key".into(), Value::String(location));
        row.insert("mime".into(), Value::String(asset.mime));
        row.insert("bytes".into(), Value::from(asset.bytes.len()));
        let bucket = env
            .var("R2_BUCKET")
            .ok()
            .map(|value| value.to_string())
            .unwrap_or_else(|| "atlas-media".into());
        row.insert("bucket".into(), Value::String(bucket));
        accepted.push(row);
    }
    *rows = accepted;
    Ok(())
}

fn map(_: Error) -> Rejected {
    Rejected::Conflict
}
