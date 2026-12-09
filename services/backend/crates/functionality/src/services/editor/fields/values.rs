use serde_json::{Value, json};
use std::collections::BTreeMap;

use super::{camel, columns, flatten};
use crate::models::editor::records::Section;
use atlas_interface::response::{Failure, Result};

pub fn values(
    s: Section,
    data: &Value,
    old: Option<&Value>,
) -> Result<BTreeMap<String, Value>> {
    let obj = data.as_object().ok_or_else(Failure::input)?;
    let mut map = BTreeMap::new();

    for column in s.columns.split_whitespace() {
        if let Some(value) = obj.get(&camel(column)) {
            columns::validate(column, value, s)?;
            map.insert(column.to_string(), stored(column, value));
        }
    }

    if old.is_none() {
        complete(s, &mut map)?;
    }

    derive(&mut map);
    Ok(map)
}

fn complete(s: Section, map: &mut BTreeMap<String, Value>) -> Result<()> {
    if s.required
        .split_whitespace()
        .any(|column| !map.contains_key(column))
    {
        return Err(Failure::input());
    }

    for (column, default) in [("metadata", json!({})), ("context", json!([]))] {
        if s.columns.split_whitespace().any(|c| c == column) {
            map.entry(column.to_string()).or_insert(default);
        }
    }

    Ok(())
}

fn derive(map: &mut BTreeMap<String, Value>) {
    for (source, target) in
        [("statement", "statement_text"), ("content", "search_text")]
    {
        if let Some(text) = map.get(source).map(flatten) {
            map.insert(target.into(), json!(text));
        }
    }
}

fn stored(column: &str, value: &Value) -> Value {
    let fallback = match column {
        "description" => json!(""),
        "level" => json!("livre"),
        "position" => json!(0),
        _ => Value::Null,
    };

    if value.is_null() {
        fallback
    } else {
        value.clone()
    }
}

#[cfg(test)]
mod tests {
    use serde_json::{Value, json};

    use super::values;
    use crate::models::editor::records::section;
    use crate::services::editor::fields::decode;

    #[test]
    fn new_records_require_their_fields_and_fill_stored_defaults() {
        let courses = section("courses").unwrap();
        let body = json!({
            "slug": "quimica",
            "title": "Química",
            "area": "exatas",
            "description": null,
            "level": null,
            "position": null
        });
        let created = values(courses, &body, None).unwrap();
        let orphan = json!({"slug": "reacoes", "title": "Reações"});

        assert_eq!(created["description"], "");
        assert_eq!(created["level"], "livre");
        assert_eq!(created["position"], 0);
        assert!(
            values(courses, &json!({"slug": "quimica", "area": "x"}), None).is_err()
        );
        assert!(values(section("modules").unwrap(), &orphan, None).is_err());
        assert!(
            values(section("areas").unwrap(), &json!({"slug": "x"}), None).is_err()
        );
    }

    #[test]
    fn icon_slug_and_reference_fields_explain_each_rejection() {
        let areas = section("areas").unwrap();
        let stored = json!({});
        let refusal = |data: Value| values(areas, &data, Some(&stored)).unwrap_err();
        let slug =
            "Use no identificador letras sem acento, números, hífens ou sublinhados.";
        let cleared = json!({"iconPreset": null, "iconAssetId": null});
        let courses = section("courses").unwrap();
        let modules = section("modules").unwrap();

        assert_eq!(
            refusal(json!({"iconPreset": "dragao"})).2,
            "Escolha um dos ícones predefinidos."
        );
        assert_eq!(refusal(json!({"slug": "Ciências"})).2, slug);
        assert_eq!(refusal(json!({"iconAssetId": 7})).1, "INVALID_INPUT");
        assert_eq!(refusal(json!({"name": " "})).0, 400);
        assert!(values(areas, &cleared, Some(&stored)).is_ok());
        assert!(values(courses, &json!({"area": ""}), Some(&stored)).is_err());
        assert!(values(modules, &json!({"courseId": ""}), Some(&stored)).is_err());
    }

    #[test]
    fn persisted_documents_are_editable_without_losing_their_structure() {
        let source = json!({
            "statement": "[{\"type\":\"paragraph\",\"text\":\"Leia.\"}]",
            "source_key": "question-key",
            "object_key": "private/location"
        });
        let decoded = decode(&source);

        assert_eq!(decoded["statement"][0]["text"], "Leia.");
        assert_eq!(decoded["sourceKey"], "question-key");
        assert!(decoded.get("objectKey").is_none());
        let set = values(
            section("questions").unwrap(),
            &json!({ "statement": decoded["statement"] }),
            Some(&decoded),
        )
        .unwrap();

        assert_eq!(set["statement_text"], "Leia.");
    }

    #[test]
    fn record_boundaries_require_parent_and_validate_types() {
        let exams = section("exams").unwrap();

        assert!(
            values(exams, &json!({"year":2026, "title":"Questões"}), None).is_err()
        );
        assert!(values(exams, &json!({"year":"texto"}), Some(&json!({}))).is_err());
        assert!(section("admin_sessions").is_err());
    }
}
