use std::collections::BTreeSet;

use serde_json::Value;
use worker::{D1Database, Error as WorkerError, Result, wasm_bindgen::JsValue};

use crate::platform::database::{rows, text};

pub const INSTITUTION: &str =
    "json_object('id',i.id,'slug',i.slug,'name',i.name,'shortName',i.short_name)";
pub const ASSET: &str = "json_object(
    'id',a.id,'key',a.key,'url','/api/assets/'||a.key,
    'mime',a.mime,'width',a.width,'height',a.height,'bytes',a.bytes,'alt',a.alt,
    'caption',a.caption,'credit',a.credit,'blurhash',a.blurhash,'sourcePath',a.source_path)";

pub fn cover(column: &str) -> String {
    format!("json((SELECT {ASSET} FROM assets a WHERE a.id={column}))")
}

fn collect(value: &Value, keys: &mut BTreeSet<String>) {
    match value {
        Value::Object(object) => {
            for (field, value) in object {
                if matches!(
                    field.as_str(),
                    "assetId" | "assetKey" | "coverAssetId" | "key"
                ) && let Some(key) = value.as_str().filter(|key| key.len() <= 512)
                    && keys.len() < 1024
                {
                    keys.insert(key.to_owned());
                }

                collect(value, keys);
            }
        }
        Value::Array(items) => items.iter().for_each(|item| collect(item, keys)),
        _ => {}
    }
}

pub async fn attachments(db: &D1Database, content: &Value) -> Result<Vec<Value>> {
    let mut keys = BTreeSet::new();
    collect(content, &mut keys);

    if keys.is_empty() {
        return Ok(Vec::new());
    }

    let keys: Vec<_> = keys.into_iter().collect();
    let batches: Vec<_> = keys.chunks(256).map(encode).collect::<Result<_>>()?;
    let sources = (1..=batches.len())
        .map(|index| format!("SELECT value FROM json_each(?{index})"))
        .collect::<Vec<_>>()
        .join(" UNION ALL ");
    let sql = format!(
        "WITH wanted AS ({sources})
         SELECT {ASSET} AS data FROM assets a
         WHERE a.id IN (SELECT value FROM wanted) OR a.key IN (SELECT value FROM wanted)
         ORDER BY a.id"
    );

    rows(db, &sql, &batches).await
}

fn encode(keys: &[String]) -> Result<JsValue> {
    let serialized = serde_json::to_string(keys)
        .map_err(|error| WorkerError::RustError(error.to_string()))?;

    Ok(text(&serialized))
}

pub const EXAM_PHASE: &str = "CASE
    WHEN e.phase IN ('Etapa única','Exame único','Prova única') THEN 'Fase única'
    WHEN lower(e.phase) LIKE '1º dia%' OR lower(e.booklet) LIKE '1º dia%' THEN '1º dia'
    WHEN lower(e.phase) LIKE '2º dia%' OR lower(e.booklet) LIKE '2º dia%' THEN '2º dia'
    WHEN e.phase IN ('Aplicação digital','Aplicação regular','Belém, Ananindeua e Marituba',
                    'Inverno','Reaplicação/PPL','Reaplicação/PPL/Segunda oportunidade',
                    'Regular','Segunda aplicação','Terceira aplicação',
                    'Vagas Remanescentes','Vestibular Indígena') THEN ''
    ELSE e.phase END";
