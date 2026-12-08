use serde_json::{Value, json};

use super::super::{change::Change, identity::State};
use super::{encoded, png};

const SHAPE: &str = "Envie name, shortName ou icon, sem outros campos.";

const NAME: &str = "Informe um nome de 1 a 60 caracteres, sem quebras de linha.";

const SHORT_NAME: &str =
    "Informe um nome curto de 1 a 20 caracteres, sem quebras de linha.";

const ICON: &str = "Envie icon como null ou como um objeto com upload.";

fn current(icon: Option<&str>) -> State {
    State {
        name: "Atlas de Estudos".into(),
        short_name: "Atlas".into(),
        icon: icon.map(str::to_owned),
    }
}

fn refused(body: Value) -> &'static str {
    let failure = Change::parse(&body).err().expect("refused change");

    assert_eq!((failure.0, failure.1), (400, "INVALID_INPUT"), "{body}");
    failure.2
}

fn upload(side: u32) -> Value {
    json!({ "upload": encoded(&png(side, side)) })
}

#[test]
fn names_are_trimmed_and_measured_in_characters() {
    let body = json!({
        "name": format!("  {}  ", "é".repeat(60)),
        "shortName": "é".repeat(20)
    });
    let plan = Change::parse(&body).unwrap().plan(&current(None));

    assert_eq!(plan.next.name, "é".repeat(60));
    assert_eq!(plan.next.short_name, "é".repeat(20));
    assert_eq!(plan.edits, [("name", "update"), ("shortName", "update")]);
    assert_eq!(refused(json!({ "name": "é".repeat(61) })), NAME);
    assert_eq!(refused(json!({ "shortName": "é".repeat(21) })), SHORT_NAME);
}

#[test]
fn names_refuse_blanks_line_breaks_and_other_types() {
    for value in [
        json!(""),
        json!("   "),
        json!("Atlas\nEstudos"),
        json!(7),
        Value::Null,
    ] {
        assert_eq!(refused(json!({ "name": value })), NAME);
        assert_eq!(refused(json!({ "shortName": value })), SHORT_NAME);
    }
}

#[test]
fn the_body_accepts_only_the_known_fields() {
    for body in [
        json!({}),
        json!([]),
        json!("Atlas"),
        json!({ "title": "Atlas" }),
        json!({ "name": "Atlas", "favicon": null }),
    ] {
        assert_eq!(refused(body), SHAPE);
    }

    for icon in [json!("abc"), json!({}), json!({ "upload": 1 })] {
        assert_eq!(refused(json!({ "icon": icon })), ICON);
    }

    let extra = json!({ "upload": encoded(&png(256, 256)), "alt": "Atlas" });

    assert_eq!(refused(json!({ "icon": extra })), ICON);
}

#[test]
fn plans_record_only_what_really_changes() {
    let icon = upload(256);
    let key = Change::parse(&json!({ "icon": icon }))
        .unwrap()
        .plan(&current(None));
    let stored = key.next.icon.clone().expect("new icon key");
    let same = json!({ "name": "Atlas de Estudos", "icon": icon });
    let repeat = Change::parse(&same).unwrap().plan(&current(Some(&stored)));
    let restore = Change::parse(&json!({ "icon": null })).unwrap();
    let restored = restore.plan(&current(Some(&stored)));
    let default = Change::parse(&json!({ "icon": null })).unwrap();

    assert_eq!(key.edits, [("icon", "update")]);
    assert_eq!(key.image.map(|image| image.key), Some(stored));
    assert!(repeat.edits.is_empty() && repeat.image.is_none());
    assert_eq!(restored.edits, [("icon", "restore")]);
    assert_eq!(restored.next, current(None));
    assert!(default.plan(&current(None)).edits.is_empty());
}
