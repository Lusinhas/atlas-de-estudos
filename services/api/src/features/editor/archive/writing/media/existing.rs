use serde::Deserialize;
use worker::{Bucket, D1Database, Error};

use super::super::database::Rejected;
use super::shape::Asset;

pub enum Current {
    Matching,
    Missing,
}

#[derive(Deserialize)]
struct Stored {
    id: String,
    location: String,
    mime: String,
}

pub async fn existing(
    db: &D1Database,
    bucket: &Bucket,
    asset: &Asset<'_>,
) -> Result<Current, Rejected> {
    let value = db.prepare("SELECT id,coalesce(object_key,key) AS location,mime FROM assets WHERE key=?")
        .bind(&[asset.key.clone().into()]).map_err(map)?.first::<Stored>(None).await.map_err(map)?;
    let Some(value) = value else {
        return Ok(Current::Missing);
    };
    if (asset.explicit_id && value.id != asset.id) || value.mime != asset.mime {
        return Err(Rejected::Conflict);
    }
    let object = bucket.get(&value.location).execute().await.map_err(map)?;
    let Some(object) =
        object.filter(|record| record.size() == asset.bytes.len() as u64)
    else {
        return Err(Rejected::Conflict);
    };
    let Some(body) = object.body() else {
        return Err(Rejected::Conflict);
    };
    let stored = body.bytes().await.map_err(map)?;

    if stored == asset.bytes {
        Ok(Current::Matching)
    } else {
        Err(Rejected::Conflict)
    }
}

fn map(_: Error) -> Rejected {
    Rejected::Conflict
}
