use serde_json::json;

use crate::models::editor::records::Change;
use crate::queries::editor::content::curriculum::taken;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

pub async fn unique(db: &Db, change: &Change<'_>) -> Result<()> {
    let scoped = change.section.name == "modules";

    if !change.changes("slug") && !(scoped && change.changes("course_id")) {
        return Ok(());
    }

    let query = taken(change.section.table, scoped);
    let args = [
        change.merged("slug"),
        json!(change.id),
        change.merged("course_id"),
    ];
    let bound = if scoped { &args[..] } else { &args[..2] };

    if db.one(&query, bound).await?.is_some() {
        return Err(Failure(400, "INVALID_INPUT", message(change.section.name)));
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

fn message(name: &str) -> &'static str {
    match name {
        "areas" => "Já existe uma categoria com este identificador.",
        "modules" => "Esta disciplina já tem uma etapa com este identificador.",
        _ => "Já existe uma disciplina com este identificador.",
    }
}
