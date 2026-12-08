use serde_json::Value;
use std::collections::BTreeSet;

pub async fn collect(
    db: &atlas_infrastructure::data::store::Store,
    doc: &Value,
) -> Result<Vec<Value>, atlas_interface::response::Failure> {
    let mut ids = BTreeSet::new();
    inspect(doc, &mut ids);

    if ids.is_empty() {
        return Ok(Vec::new());
    }

    let values = serde_json::to_string(&ids).unwrap();
    db.rows(
        "SELECT id,key,mime,width,height,bytes,alt,caption,credit,blurhash,url
        FROM atlas_asset WHERE key IN (SELECT value FROM json_each(?1))
        OR id IN (SELECT value FROM json_each(?1)) ORDER BY id",
        &[&values],
    )
    .await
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
