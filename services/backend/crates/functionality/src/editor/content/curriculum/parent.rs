use worker::D1PreparedStatement;

use super::Change;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

pub async fn area(db: &Db, change: &Change<'_>) -> Result<Vec<D1PreparedStatement>> {
    if !change.changes("area") {
        return Ok(vec![]);
    }

    let area = change.merged("area");
    let args = std::slice::from_ref(&area);
    let found = db
        .one("SELECT 1 AS found FROM areas WHERE slug=?", args)
        .await?;

    if found.is_none() {
        return Err(Failure(
            400,
            "INVALID_INPUT",
            "Escolha uma categoria cadastrada.",
        ));
    }

    Ok(vec![db.guard("SELECT 1 FROM areas WHERE slug=?", args)?])
}

pub async fn course(db: &Db, change: &Change<'_>) -> Result<()> {
    if !change.changes("course_id") {
        return Ok(());
    }

    let course = change.merged("course_id");
    let found = db
        .one(
            "SELECT 1 AS found FROM courses WHERE id=?",
            std::slice::from_ref(&course),
        )
        .await?;

    if found.is_none() {
        return Err(Failure(
            400,
            "INVALID_INPUT",
            "Escolha uma disciplina cadastrada.",
        ));
    }

    Ok(())
}
