use serde_json::{Map, Value};

use super::layout::{append_all, subitems, table};
use super::metadata::figure;
use super::validation::{Document, choice, optional, positive, text, url};

type Block = Map<String, Value>;

pub(super) fn fields(kind: &str) -> Option<&'static [&'static str]> {
    Some(match kind {
        "paragraph" => &["role", "text"],
        "heading" => &["level", "id", "text"],
        "quote" => &["text", "source", "attribution"],
        "list" => &["items", "ordered"],
        "table" => &["caption", "headers", "rows", "columnWidths"],
        "figure" => &["label", "asset", "layout"],
        "formula" => &["label", "tex", "display"],
        "source" => &["text", "url", "provider", "page", "accessedAt"],
        "callout" => &["title", "text", "tone"],
        "divider" => &[],
        "subitems" => &["items"],
        _ => return None,
    })
}

pub(super) fn validate(
    doc: &mut Document,
    kind: &str,
    block: &Block,
    depth: usize,
) -> Option<()> {
    let valid = match kind {
        "paragraph" => optional(block, "role", |v| {
            choice(v, &["body", "lead", "note", "question"])
        }),
        "heading" => {
            matches!(block.get("level").and_then(Value::as_u64), Some(2..=4))
                && optional(block, "id", |v| text(v, 120))
        }
        "quote" => {
            optional(block, "source", |v| text(v, 1000))
                && optional(block, "attribution", |v| text(v, 120_000))
        }
        "list" => optional(block, "ordered", Value::is_boolean),
        "table" => return table(doc, block),
        "figure"
            if optional(block, "label", |v| text(v, 200))
                && optional(block, "layout", |v| {
                    choice(v, &["inline", "wide", "full", "margin"])
                }) =>
        {
            return figure(doc, block.get("asset")?);
        }
        "formula" => {
            optional(block, "label", |v| text(v, 200))
                && optional(block, "display", Value::is_boolean)
                && block.get("tex").is_some_and(|value| text(value, 20_000))
                && block
                    .get("tex")
                    .and_then(Value::as_str)
                    .is_some_and(|v| !v.is_empty())
        }
        "source" => {
            optional(block, "url", url)
                && optional(block, "provider", |v| text(v, 300))
                && optional(block, "page", positive)
                && optional(block, "accessedAt", |v| text(v, 40))
        }
        "callout" => {
            optional(block, "title", |v| text(v, 120_000))
                && optional(block, "tone", |v| {
                    choice(v, &["info", "success", "warning", "danger", "note"])
                })
        }
        "divider" => return Some(()),
        "subitems" => return subitems(doc, block, depth),
        _ => return None,
    };
    if !valid {
        return None;
    }

    match kind {
        "list" => append_all(doc, block.get("items")?, 1, 200),
        "formula" => doc.append(block.get("tex")?),
        "source" => block
            .get("text")
            .map_or(Some(()), |value| doc.append(value)),
        _ => doc.append(block.get("text")?),
    }
}
