use std::collections::BTreeSet;

use serde_json::Value;

use atlas_infrastructure::queries::Store;
use atlas_interface::models::Failure;

const ASSETS: &str =
    "SELECT id,key,mime,width,height,bytes,alt,caption,credit,blurhash,url
        FROM atlas_asset WHERE key IN (SELECT value FROM json_each(?1))
        OR id IN (SELECT value FROM json_each(?1)) ORDER BY id";

pub(crate) async fn location(db: &Store, key: &str) -> Result<Value, Failure> {
    db.one(
        "SELECT coalesce(object_key,key) location,mime FROM assets WHERE key=?",
        &[key],
    )
    .await
}

pub(crate) async fn collect(db: &Store, doc: &Value) -> Result<Vec<Value>, Failure> {
    let mut ids = BTreeSet::new();
    inspect(doc, &mut ids);

    if ids.is_empty() {
        return Ok(Vec::new());
    }

    let values = serde_json::to_string(&ids).unwrap();
    db.rows(ASSETS, &[&values]).await
}

pub(crate) async fn gather(
    db: &Store,
    docs: &[Value],
) -> Result<Vec<Vec<Value>>, Failure> {
    let sets: Vec<BTreeSet<&str>> = docs.iter().map(references).collect();
    let all: BTreeSet<&str> = sets.iter().flatten().copied().collect();

    if all.is_empty() {
        return Ok(vec![Vec::new(); docs.len()]);
    }

    let values = serde_json::to_string(&all).unwrap();
    let rows = db.rows(ASSETS, &[&values]).await?;

    Ok(sets.iter().map(|set| owned(&rows, set)).collect())
}

fn references(doc: &Value) -> BTreeSet<&str> {
    let mut ids = BTreeSet::new();
    inspect(doc, &mut ids);
    ids
}

fn owned(rows: &[Value], set: &BTreeSet<&str>) -> Vec<Value> {
    let listed = |value: &Value| value.as_str().is_some_and(|text| set.contains(text));

    rows.iter()
        .filter(|row| listed(&row["key"]) || listed(&row["id"]))
        .cloned()
        .collect()
}

fn inspect<'a>(value: &'a Value, keys: &mut BTreeSet<&'a str>) {
    match value {
        Value::Array(items) => {
            for item in items {
                inspect(item, keys);
            }
        }
        Value::Object(map) => {
            for (key, v) in map {
                if matches!(key.as_str(), "key" | "assetId" | "coverAssetId")
                    && let Some(value) = v.as_str()
                {
                    keys.insert(value);
                }

                inspect(v, keys);
            }
        }
        _ => {}
    }
}
