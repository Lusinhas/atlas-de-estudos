use crate::models::editor::archive::Table;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

pub async fn revision(db: &Db) -> Result<String> {
    let row = db
        .one(
            "SELECT generation||'-'||version AS rev FROM export_revision WHERE id=1",
            &[],
        )
        .await?
        .ok_or_else(Failure::conflict)?;

    Ok(row["rev"].as_str().unwrap_or("").to_owned())
}

pub async fn verify(db: &Db, expected: &str) -> Result<()> {
    if revision(db).await? != expected {
        return Err(Failure(
            409,
            "EXPORT_CHANGED",
            "O acervo mudou. Prepare a exportação novamente.",
        ));
    }

    Ok(())
}

pub fn sizes(t: Table) -> String {
    format!(
        "SELECT sum(n) AS n FROM (SELECT length(cast({} AS blob))+{}
        AS n FROM {} ORDER BY {} LIMIT ? OFFSET ?)",
        t.projection(),
        if t.name == "assets" { "bytes" } else { "0" },
        t.name,
        t.order()
    )
}

pub fn rows(t: Table) -> String {
    let extra = if t.name == "assets" {
        "coalesce(object_key,key)"
    } else {
        "NULL"
    };

    format!(
        "SELECT {} AS data,{extra} AS physical FROM {} ORDER BY {}
        LIMIT ? OFFSET ?",
        t.projection(),
        t.name,
        t.order()
    )
}

pub fn partition(t: Table, limit: usize) -> String {
    let media = if t.name == "assets" {
        "bytes AS media, key AS mediaKey"
    } else {
        "NULL AS media, NULL AS mediaKey"
    };

    format!(
        "SELECT length(CAST({} AS BLOB)) AS size, {media}
         FROM {}
         ORDER BY {}
         LIMIT {limit} OFFSET ?",
        t.projection(),
        t.name,
        t.order()
    )
}
