use serde_json::{Map, Value};

use crate::services::accounts::site::image::{Image, decode};
use atlas_interface::response::{Failure, Result};

const FIELDS: [&str; 3] = ["name", "shortName", "icon"];

const SHAPE: &str = "Envie name, shortName ou icon, sem outros campos.";

const NAME: &str = "Informe um nome de 1 a 60 caracteres, sem quebras de linha.";

const SHORT_NAME: &str =
    "Informe um nome curto de 1 a 20 caracteres, sem quebras de linha.";

const ICON: &str = "Envie icon como null ou como um objeto com upload.";

pub(crate) struct Change {
    pub(crate) name: Option<String>,
    pub(crate) short_name: Option<String>,
    pub(crate) icon: Option<Option<Image>>,
}

impl Change {
    pub(crate) fn parse(body: &Value) -> Result<Self> {
        let fields = body
            .as_object()
            .filter(|fields| known(fields))
            .ok_or_else(|| Failure::invalid(SHAPE))?;

        Ok(Self {
            name: text(fields.get("name"), 60, NAME)?,
            short_name: text(fields.get("shortName"), 20, SHORT_NAME)?,
            icon: fields.get("icon").map(icon).transpose()?,
        })
    }
}

fn known(fields: &Map<String, Value>) -> bool {
    !fields.is_empty() && fields.keys().all(|key| FIELDS.contains(&key.as_str()))
}

fn text(
    value: Option<&Value>,
    limit: usize,
    message: &'static str,
) -> Result<Option<String>> {
    let Some(value) = value else {
        return Ok(None);
    };
    let text = value
        .as_str()
        .map(str::trim)
        .filter(|text| fits(text, limit))
        .ok_or_else(|| Failure::invalid(message))?;

    Ok(Some(text.to_owned()))
}

fn fits(text: &str, limit: usize) -> bool {
    let length = text.chars().count();

    (1..=limit).contains(&length) && !text.chars().any(char::is_control)
}

fn icon(value: &Value) -> Result<Option<Image>> {
    if value.is_null() {
        return Ok(None);
    }

    let upload = value
        .as_object()
        .filter(|fields| fields.len() == 1)
        .and_then(|fields| fields.get("upload"))
        .and_then(Value::as_str)
        .ok_or_else(|| Failure::invalid(ICON))?;

    decode(upload).map(Some)
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::{Value, json};

    use super::Change;
    use crate::queries::accounts::site::record::State;
    use crate::services::accounts::site::samples::{encoded, png};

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
}
