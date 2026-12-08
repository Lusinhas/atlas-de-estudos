use serde_json::{Value, json};
use worker::D1PreparedStatement;

use crate::models::editor::records::section;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

pub(crate) fn guard(
    db: &Db,
    name: &str,
    id: &str,
    old: &Value,
    data: &Value,
) -> Result<D1PreparedStatement> {
    if !data["revision"].is_string() {
        return Err(Failure::input());
    }

    if data["revision"] != old["revision"] {
        return Err(Failure::conflict());
    }

    let table = section(name)?.table;
    db.guard(
        &format!("SELECT 1 FROM {table} WHERE id=?2 AND coalesce(
            (SELECT revision FROM editorial_revisions WHERE resource=?1 AND id=?2),?3)=?3"),
        &[json!(name), json!(id), old["revision"].clone()],
    )
}

pub(crate) fn bump(db: &Db, resource: &str, id: &str) -> Result<D1PreparedStatement> {
    db.sql(
        "INSERT INTO editorial_revisions (resource,id,revision)
        VALUES (?,?,lower(hex(randomblob(16)))) ON CONFLICT(resource,id)
        DO UPDATE SET revision=excluded.revision",
        &[json!(resource), json!(id)],
    )
}
