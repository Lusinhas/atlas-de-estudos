use serde_json::{Value, json};
use std::collections::BTreeMap;

use crate::features::editor::curriculum::Change;
use crate::features::editor::fields::{names, section, values};

#[test]
fn editorial_sections_include_categories_disciplines_and_stages() {
    let listed = names().collect::<Vec<_>>();
    let courses = section("courses").unwrap();

    for name in ["areas", "courses", "modules"] {
        assert!(listed.contains(&name), "{name}");
    }

    assert_eq!(courses.required, "slug title area");
    assert_eq!(courses.search, "title");
    assert!(courses.columns.contains("icon_preset icon_asset_id"));
    assert_eq!(section("modules").unwrap().required, "course_id slug title");
    assert_eq!(section("areas").unwrap().required, "slug name");
}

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
    assert!(values(courses, &json!({"slug": "quimica", "area": "x"}), None).is_err());
    assert!(values(section("modules").unwrap(), &orphan, None).is_err());
    assert!(values(section("areas").unwrap(), &json!({"slug": "x"}), None).is_err());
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
fn changes_read_omitted_columns_from_the_stored_record() {
    let values = BTreeMap::from([("icon_preset".to_owned(), json!("flask"))]);
    let previous = json!({"slug": "quimica", "iconAssetId": "imagem"});
    let edit = change("courses", &values, Some(&previous));
    let draft = change("areas", &values, None);

    assert!(!edit.creating());
    assert_eq!(edit.merged("icon_preset"), "flask");
    assert_eq!(edit.merged("icon_asset_id"), "imagem");
    assert!(edit.changes("icon_preset"));
    assert!(!edit.changes("slug"));
    assert!(draft.creating());
    assert!(draft.changes("slug"));
    assert_eq!(draft.merged("icon_asset_id"), Value::Null);
}

fn change<'a>(
    name: &str,
    values: &'a BTreeMap<String, Value>,
    previous: Option<&'a Value>,
) -> Change<'a> {
    Change {
        section: section(name).unwrap(),
        id: "registro",
        values,
        previous,
    }
}
