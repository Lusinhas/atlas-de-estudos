use crate::platform::store::Db;
use crate::transport::response::{Failure, Result};

mod download;
mod import;
mod media;
mod plan;

pub(super) use download::download;
pub(super) use import::import;
pub(super) use plan::plan;

async fn revision(db: &Db) -> Result<String> {
    let row = db
        .one(
            "SELECT generation||'-'||version AS rev FROM export_revision WHERE id=1",
            &[],
        )
        .await?
        .ok_or_else(Failure::conflict)?;

    Ok(row["rev"].as_str().unwrap_or("").to_owned())
}

async fn verify(db: &Db, expected: &str) -> Result<()> {
    if revision(db).await? != expected {
        return Err(Failure(
            409,
            "EXPORT_CHANGED",
            "O acervo mudou. Prepare a exportação novamente.",
        ));
    }

    Ok(())
}
