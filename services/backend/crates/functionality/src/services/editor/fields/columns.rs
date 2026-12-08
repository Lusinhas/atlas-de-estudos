use serde_json::Value;
use time::{OffsetDateTime, format_description::well_known::Rfc3339};

use crate::models::editor::records::Section;
use crate::services::editor::content::icon;
use atlas_interface::request::identifier;
use atlas_interface::response::{Failure, Result};

const SLUG: &str =
    "Use no identificador letras sem acento, números, hífens ou sublinhados.";

pub fn validate(col: &str, value: &Value, s: Section) -> Result<()> {
    let required = s.required.split_whitespace().any(|c| c == col);

    if value.is_null() && !required {
        return Ok(());
    }

    if col == "icon_preset" {
        return icon::preset(value);
    }

    if rule(col, value, required) {
        return Ok(());
    }

    Err(if col == "slug" {
        Failure(400, "INVALID_INPUT", SLUG)
    } else {
        Failure::input()
    })
}

fn rule(col: &str, value: &Value, required: bool) -> bool {
    match col {
        "year" => value.as_u64().is_some_and(|n| (1800..=2500).contains(&n)),
        "number" => value.as_u64().is_some_and(|n| n > 0 && n <= 100000),
        "page" | "reading_minutes" | "position" => {
            value.as_u64().is_some_and(|n| n <= 100000)
        }
        "context" | "content" | "statement" => value.is_array(),
        "metadata" => value.is_object(),
        "slug" => value.as_str().is_some_and(slug),
        "published_at" => value
            .as_str()
            .is_some_and(|v| OffsetDateTime::parse(v, &Rfc3339).is_ok()),
        "area" | "course_id" | "icon_asset_id" => {
            value.as_str().is_some_and(|v| identifier(v).is_ok())
        }
        _ => value
            .as_str()
            .is_some_and(|v| v.len() <= 16000 && (!required || !v.trim().is_empty())),
    }
}

fn slug(value: &str) -> bool {
    !value.is_empty()
        && value.len() <= 256
        && value
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_')
}
