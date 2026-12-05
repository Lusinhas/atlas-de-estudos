use serde::Deserialize;
use serde_json::Value;
use worker::{D1Database, Env, Result};

use crate::features::editor::{audit, auth::Session};
use crate::platform::input;

pub struct Upload {
    pub id: String,
    pub key: String,
    pub location: String,
    pub bucket: String,
    pub kind: String,
    pub size: usize,
}

pub async fn reserve(db: &D1Database, asset: &Upload) -> Result<()> {
    db.prepare("INSERT INTO asset_uploads(location,key,next_check_at) VALUES(?,?,?)")
        .bind(&[
            asset.location.clone().into(),
            asset.key.clone().into(),
            ((input::epoch() + 30 * 60_000) as f64).into(),
        ])?
        .run()
        .await?;
    Ok(())
}

pub async fn publish(
    db: &D1Database,
    asset: &Upload,
    session: &Session,
    alt: &str,
) -> Result<bool> {
    let now = input::instant(input::epoch());
    let insert = db.prepare(
        "INSERT INTO assets(id,key,bucket,mime,bytes,created_at,object_key,alt)
         SELECT ?1,?2,?3,?4,?5,?6,?7,?9
         WHERE EXISTS(SELECT 1 FROM asset_uploads
             WHERE location=?7 AND key=?2 AND abandoned=0)
           AND EXISTS(SELECT 1 FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id
             WHERE s.id=?8 AND s.expires_at>?6 AND s.revoked_at IS NULL AND u.disabled=0)
         ON CONFLICT(key) DO NOTHING RETURNING id",
    ).bind(&[
        asset.id.clone().into(), asset.key.clone().into(), asset.bucket.clone().into(),
        asset.kind.clone().into(), (asset.size as f64).into(), now.clone().into(),
        asset.location.clone().into(), session.id.clone().into(), alt.into(),
    ])?;
    let remove = db
        .prepare(
            "DELETE FROM asset_uploads WHERE location=?1
         AND EXISTS(SELECT 1 FROM assets WHERE object_key=?1)",
        )
        .bind(&[asset.location.clone().into()])?;
    let changes = db
        .batch(vec![
            insert,
            audit(db, session, "create", "asset", &asset.id, &now)?,
            remove,
        ])
        .await?;
    match changes.first() {
        Some(result) => Ok(!result.results::<Value>()?.is_empty()),
        None => Ok(false),
    }
}

pub async fn reconcile(env: &Env) -> Result<()> {
    let db = env.d1("DB")?;
    let bucket = env.bucket("MEDIA")?;
    let now = input::epoch();
    let rows = db.prepare(
        "UPDATE asset_uploads SET abandoned=CASE abandoned WHEN 0 THEN 1 ELSE abandoned END,
            next_check_at=?1 WHERE location IN (
              SELECT u.location FROM asset_uploads u WHERE next_check_at<=?2
              AND NOT EXISTS(SELECT 1 FROM assets a WHERE a.object_key=u.location)
              ORDER BY next_check_at,location LIMIT 12
            ) RETURNING location",
    ).bind(&[((now + 5 * 60_000) as f64).into(), (now as f64).into()])?.all().await?
        .results::<Location>()?;

    for row in rows {
        bucket.delete(&row.location).await?;
        db.prepare("UPDATE asset_uploads SET next_check_at=? WHERE location=?")
            .bind(&[
                ((now + 24 * 60 * 60_000) as f64).into(),
                row.location.into(),
            ])?
            .run()
            .await?;
    }

    Ok(())
}

#[derive(Deserialize)]
struct Location {
    location: String,
}
