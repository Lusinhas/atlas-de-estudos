mod choices;
mod persist;
mod solution;

pub(crate) use choices::answer;

use serde_json::Value;
use worker::D1PreparedStatement;

use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub(in crate::editor) fn append(
    db: &Db,
    batch: &mut Vec<D1PreparedStatement>,
    id: &str,
    data: &Value,
    previous: Option<&Value>,
) -> Result<()> {
    answer(data, previous)?;

    let choices = choices::changed(data, previous)?;
    let solution = solution::changed(data, previous)?;

    if let Some(choices) = choices {
        persist::choices(db, batch, id, choices)?;
    }

    if let Some(solution) = solution {
        persist::solution(db, batch, id, solution)?;
    }

    Ok(())
}
