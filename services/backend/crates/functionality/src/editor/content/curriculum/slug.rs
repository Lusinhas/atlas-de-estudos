use serde_json::json;
use worker::D1PreparedStatement;

use super::Change;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

pub async fn unique(db: &Db, change: &Change<'_>) -> Result<()> {
    let scoped = change.section.name == "modules";

    if !change.changes("slug") && !(scoped && change.changes("course_id")) {
        return Ok(());
    }

    let scope = if scoped { " AND course_id=?3" } else { "" };
    let query = format!(
        "SELECT 1 AS taken FROM {} WHERE slug=?1 AND id<>?2{scope}",
        change.section.table
    );
    let args = [
        change.merged("slug"),
        json!(change.id),
        change.merged("course_id"),
    ];
    let bound = if scoped { &args[..] } else { &args[..2] };

    if db.one(&query, bound).await?.is_some() {
        return Err(Failure(400, "INVALID_INPUT", taken(change.section.name)));
    }

    Ok(())
}

pub fn immutable(change: &Change<'_>) -> Result<()> {
    if change.creating() || !change.changes("slug") {
        return Ok(());
    }

    Err(Failure(
        400,
        "INVALID_INPUT",
        "O identificador da categoria não muda depois da criação.",
    ))
}

pub fn rename(db: &Db, change: &Change<'_>) -> Result<Vec<D1PreparedStatement>> {
    let Some(record) = change.previous.filter(|_| change.changes("slug")) else {
        return Ok(vec![]);
    };

    Ok(vec![db.sql(
        "UPDATE course_study_orders SET course_slug=? WHERE course_slug=?",
        &[change.merged("slug"), record["slug"].clone()],
    )?])
}

fn taken(name: &str) -> &'static str {
    match name {
        "areas" => "Já existe uma categoria com este identificador.",
        "modules" => "Esta disciplina já tem uma etapa com este identificador.",
        _ => "Já existe uma disciplina com este identificador.",
    }
}
