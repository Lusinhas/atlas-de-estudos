use serde_json::Value;
use worker::D1PreparedStatement;

use crate::queries::editor::content::question;
use crate::services::editor::content::{choices, solution};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub(crate) fn append(
    db: &Db,
    batch: &mut Vec<D1PreparedStatement>,
    id: &str,
    data: &Value,
    previous: Option<&Value>,
) -> Result<()> {
    choices::answer(data, previous)?;

    let choices = choices::changed(data, previous)?;
    let solution = solution::changed(data, previous)?;

    if let Some(choices) = choices {
        question::choices(db, batch, id, choices)?;
    }

    if let Some(solution) = solution {
        question::solution(db, batch, id, solution)?;
    }

    Ok(())
}
