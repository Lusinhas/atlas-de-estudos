use serde_json::{Map, Value};

use super::validation::{Document, optional, text};

type Block = Map<String, Value>;

pub(super) fn table(doc: &mut Document, block: &Block) -> Option<()> {
    if !optional(block, "columnWidths", |v| {
        v.as_array().is_some_and(|row| {
            row.len() <= 30 && row.iter().all(|n| n.as_f64().is_some_and(|n| n > 0.0))
        })
    }) {
        return None;
    }

    if let Some(caption) = block.get("caption") {
        doc.append(caption)?;
    }
    if let Some(headers) = block.get("headers") {
        append_all(doc, headers, 0, 30)?;
    }
    for row in block
        .get("rows")?
        .as_array()
        .filter(|rows| rows.len() <= 200)?
    {
        append_all(doc, row, 0, 30)?;
    }

    Some(())
}

pub(super) fn subitems(doc: &mut Document, block: &Block, depth: usize) -> Option<()> {
    for item in block
        .get("items")?
        .as_array()
        .filter(|v| (1..=30).contains(&v.len()))?
    {
        let item = item.as_object()?;
        if item.len() != 2
            || !text(item.get("label")?, 8)
            || item.get("label")?.as_str()?.is_empty()
        {
            return None;
        }

        let blocks = item
            .get("blocks")?
            .as_array()
            .filter(|blocks| blocks.len() <= 40)?;
        doc.visit(blocks, depth + 1)?;
    }

    Some(())
}

pub(super) fn append_all(
    doc: &mut Document,
    value: &Value,
    min: usize,
    max: usize,
) -> Option<()> {
    let values = value
        .as_array()
        .filter(|values| (min..=max).contains(&values.len()))?;
    for value in values {
        doc.append(value)?;
    }

    Some(())
}
