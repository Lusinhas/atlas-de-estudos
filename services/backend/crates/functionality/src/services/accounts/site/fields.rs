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
