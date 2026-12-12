use crate::models::editor::archive::Table;
use crate::services::editor::fields::camel;
use atlas_infrastructure::{queries::Db, services::crypto::hash};
use atlas_interface::models::{Failure, Result};
use serde_json::{Value, json};

pub(crate) fn normalize(t: Table, value: &Value, date: &str) -> Result<Value> {
    let obj = value.as_object().ok_or_else(Failure::input)?;
    let mut row = json!({});

    for col in t.columns.split_whitespace() {
        if let Some(v) = obj.get(&camel(col)) {
            row[col] = if v.is_object() || v.is_array() {
                json!(v.to_string())
            } else {
                v.clone()
            };
        }
    }

    if t.columns.split_whitespace().any(|c| c == "created_at")
        && row["created_at"].is_null()
    {
        row["created_at"] = json!(date);
    }

    if t.keys == "id" && row["id"].is_null() {
        let seed = ["slug", "source_key", "key"]
            .iter()
            .find_map(|k| row[k].as_str())
            .ok_or_else(Failure::input)?;

        row["id"] = json!(hash(format!("{}:{seed}", t.name).as_bytes()));
    }

    if t.keys
        .split(',')
        .any(|key| row[key].as_str().is_none_or(str::is_empty))
    {
        return Err(Failure::input());
    }

    Ok(row)
}

pub(super) async fn clock(db: &Db) -> Result<String> {
    let row = db
        .one("SELECT strftime('%Y-%m-%dT%H:%M:%fZ','now') AS time", &[])
        .await?;

    Ok(row.unwrap()["time"].as_str().unwrap().to_owned())
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::json;

    use super::normalize;
    use crate::models::editor::archive::table;
    use atlas_infrastructure::services::crypto::hash;

    const DATE: &str = "2026-12-08T00:00:00.000Z";

    #[test]
    fn rows_keep_known_columns_and_fill_the_date_and_derived_id() {
        let subjects = table("subjects").unwrap();
        let source = json!({
            "slug": "fracoes",
            "name": "Frações",
            "parentId": null,
            "unknown": "ignorado"
        });
        let row = normalize(subjects, &source, DATE).unwrap();
        let id = hash("subjects:fracoes".as_bytes());

        assert_eq!(row["id"], json!(id));
        assert_eq!(row["created_at"], DATE);
        assert_eq!(row["name"], "Frações");
        assert!(row.get("unknown").is_none());
        assert!(row.get("parent_id").is_some_and(|value| value.is_null()));
    }

    #[test]
    fn nested_values_are_stored_as_json_text() {
        let lessons = table("lessons").unwrap();
        let source = json!({"id": "a", "content": [{"type": "text"}]});
        let row = normalize(lessons, &source, DATE).unwrap();

        assert_eq!(row["content"], r#"[{"type":"text"}]"#);
    }

    #[test]
    fn rows_without_an_identity_are_refused() {
        let subjects = table("subjects").unwrap();

        for source in [
            json!("texto"),
            json!({"name": "Sem chave"}),
            json!({"id": "", "slug": "vazio"}),
        ] {
            let error = normalize(subjects, &source, DATE).unwrap_err();

            assert_eq!(error.1, "INVALID_INPUT", "{source}");
        }
    }
}
