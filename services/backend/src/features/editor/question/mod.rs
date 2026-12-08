mod choices;
mod persist;
mod solution;

pub(crate) use choices::answer;

use serde_json::Value;
use worker::D1PreparedStatement;

use crate::platform::store::Db;
use crate::transport::response::Result;

pub(super) fn append(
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
        persist::choices(db, batch, id, choices)?;
    }

    if let Some(solution) = solution {
        persist::solution(db, batch, id, solution)?;
    }

    Ok(())
}
