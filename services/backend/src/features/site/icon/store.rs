use serde_json::json;
use worker::{D1PreparedStatement, Env};

use super::image::Image;
use crate::{platform::store::Db, transport::response::Result};

const REGISTER: &str = "
    INSERT INTO site_icons (key, mime, bytes, width, height)
    VALUES (?1, ?2, ?3, ?4, ?4)
    ON CONFLICT(key) DO NOTHING
";

pub(super) fn location(key: &str) -> String {
    format!("@atlas/site/icon/{key}")
}

pub(crate) fn register(db: &Db, image: &Image) -> Result<D1PreparedStatement> {
    let values = [
        json!(image.key),
        json!(image.mime),
        json!(image.bytes.len()),
        json!(image.side),
    ];

    db.sql(REGISTER, &values)
}

pub(crate) async fn put(env: &Env, image: Image) -> Result<()> {
    env.bucket("MEDIA")?
        .put(location(&image.key), image.bytes)
        .sha256(image.digest)
        .execute()
        .await?;

    Ok(())
}
