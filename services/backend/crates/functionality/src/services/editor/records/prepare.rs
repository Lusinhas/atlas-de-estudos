use serde_json::Value;
use worker::D1PreparedStatement;

use super::{lesson, question, transcription::transcription};
use crate::models::editor::records::{Change, Section};
use crate::queries::editor::records::revision::{bump, guard};
use crate::queries::editor::records::statements::{insert, update};
use crate::queries::editor::relations;
use crate::services::editor::{curriculum, fields};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub(crate) async fn prepare(
    db: &Db,
    section: Section,
    id: &str,
    data: &Value,
    previous: Option<&Value>,
) -> Result<Vec<D1PreparedStatement>> {
    let mut values = fields::values(section, data, previous)?;
    transcription(section.name, data, previous, &mut values)?;

    let mut batch = relations::check_links(db, &values)?;
    let change = Change {
        section,
        id,
        values: &values,
        previous,
    };

    batch.extend(curriculum::rules(db, &change).await?);

    if let Some(record) = previous {
        batch.push(guard(db, section.name, id, record, data)?);

        if !values.is_empty() {
            batch.push(update(db, section, id, &values)?);
        }
    } else {
        batch.push(insert(db, section, id, &values)?);
    }

    match section.name {
        "questions" => question::append(db, &mut batch, id, data, previous)?,
        "lessons" => lesson::append(db, &mut batch, &values, data, previous)?,
        _ => {}
    }

    batch.push(bump(db, section.name, id)?);

    Ok(batch)
}
