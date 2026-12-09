use serde_json::{Value, json};
use worker::{D1PreparedStatement, Env};

use crate::services::accounts::site::image::Image;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

const REGISTER: &str = "
    INSERT INTO site_icons (key, mime, bytes, width, height)
    VALUES (?1, ?2, ?3, ?4, ?4)
    ON CONFLICT(key) DO NOTHING
";

const ICON: &str = "SELECT mime, bytes FROM site_icons WHERE key = ?1";

pub(crate) const ORPHANS: &str = "
    DELETE FROM site_icons
    WHERE key IN (
        SELECT key
        FROM site_icons
        WHERE created_at < strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 day')
            AND key NOT IN (
                SELECT icon_key FROM site_identity WHERE icon_key IS NOT NULL
            )
        ORDER BY created_at
        LIMIT 20
    )
    RETURNING key
";

pub async fn sweep(env: &Env) -> Result<()> {
    let db = Db::open(env)?;
    let bucket = env.bucket("MEDIA")?;

    for row in db.rows(ORPHANS, &[]).await? {
        if let Some(key) = row["key"].as_str() {
            bucket.delete(location(key)).await?;
        }
    }

    Ok(())
}

pub(crate) async fn icon(db: &Db, key: &str) -> Result<Option<Value>> {
    db.one(ICON, &[json!(key)]).await
}

pub(crate) fn location(key: &str) -> String {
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
