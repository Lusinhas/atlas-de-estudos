use worker::D1PreparedStatement;

use super::{parent, slug};
use crate::models::editor::records::Change;
use crate::queries::editor::content::curriculum::rename;
use crate::services::editor::content::icon;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub(crate) async fn rules(
    db: &Db,
    change: &Change<'_>,
) -> Result<Vec<D1PreparedStatement>> {
    match change.section.name {
        "areas" => area(db, change).await,
        "courses" => course(db, change).await,
        "modules" => module(db, change).await,
        _ => Ok(vec![]),
    }
}

async fn area(db: &Db, change: &Change<'_>) -> Result<Vec<D1PreparedStatement>> {
    slug::immutable(change)?;
    check_icon(db, change).await?;
    slug::unique(db, change).await?;

    Ok(vec![])
}

async fn course(db: &Db, change: &Change<'_>) -> Result<Vec<D1PreparedStatement>> {
    check_icon(db, change).await?;
    slug::unique(db, change).await?;

    let mut writes = parent::area(db, change).await?;

    writes.extend(rename(db, change)?);
    Ok(writes)
}

async fn module(db: &Db, change: &Change<'_>) -> Result<Vec<D1PreparedStatement>> {
    parent::course(db, change).await?;
    slug::unique(db, change).await?;

    Ok(vec![])
}

async fn check_icon(db: &Db, change: &Change<'_>) -> Result<()> {
    let preset = change.merged("icon_preset");
    let asset = change.merged("icon_asset_id");

    icon::exclusive(&preset, &asset)?;

    match change
        .values
        .get("icon_asset_id")
        .filter(|id| !id.is_null())
    {
        Some(id) => icon::image(db, id).await,
        None => Ok(()),
    }
}
