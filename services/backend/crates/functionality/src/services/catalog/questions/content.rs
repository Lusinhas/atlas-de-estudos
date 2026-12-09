use serde_json::Value;

use atlas_infrastructure::data::store::{Store, field};
use atlas_interface::response::Failure;

use super::metadata::{apply_variant, question};
use crate::{library::media, queries::catalog::questions::content};

pub(crate) async fn read(
    db: &Store,
    id: &str,
    exam: Option<&str>,
) -> Result<Value, Failure> {
    load(db, id, exam, content::item()).await
}

pub(crate) async fn graded(db: &Store, id: &str) -> Result<Value, Failure> {
    let query = content::graded();
    load(db, id, None, &query).await
}

pub(crate) async fn read_all(db: &Store, ids: &[&str]) -> Result<Vec<Value>, Failure> {
    if ids.is_empty() {
        return Ok(Vec::new());
    }

    let pages = content::several(db, ids).await?;

    let questions = pages
        .chunks(3)
        .map(|page| assemble(page[0].clone(), page[1].clone(), page[2].clone()))
        .collect::<Result<Vec<_>, _>>()?;
    let assets = media::gather(db, &questions).await?;

    Ok(questions.into_iter().zip(assets).map(attach).collect())
}

async fn load(
    db: &Store,
    id: &str,
    exam: Option<&str>,
    query: &str,
) -> Result<Value, Failure> {
    let [rows, choices, solutions] = content::single(db, id, exam, query).await?;
    let q = assemble(rows, choices, solutions)?;
    let assets = media::collect(db, &q).await?;

    Ok(attach((q, assets)))
}

fn assemble(
    rows: Vec<Value>,
    choices: Vec<Value>,
    solutions: Vec<Value>,
) -> Result<Value, Failure> {
    let mut q = rows.into_iter().next().ok_or_else(Failure::missing)?;

    if field(&mut q, "visible") != 1 {
        return Err(Failure::pending());
    }

    apply_variant(&mut q);
    q["choices"] = choices.into();
    q["solution"] = solutions.into_iter().next().unwrap_or_default();
    q["metadata"] = question(&q["metadata"]);
    q["hints"] = q["metadata"]["hints"]
        .as_array()
        .cloned()
        .unwrap_or_default()
        .into();

    Ok(q)
}

fn attach((mut q, assets): (Value, Vec<Value>)) -> Value {
    for choice in q["choices"].as_array_mut().unwrap() {
        choice["asset"] = assets
            .iter()
            .find(|a| a["id"] == choice["assetId"])
            .cloned()
            .unwrap_or_default();
    }

    q["assets"] = assets.into();

    q
}
