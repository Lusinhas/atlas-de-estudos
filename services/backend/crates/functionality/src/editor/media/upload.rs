use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use sha2::{Digest, Sha256};

use super::{reserve, source};
use crate::accounts::account::authorize;
use atlas_infrastructure::crypto::random;
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::form;
use atlas_interface::response::{Failure, Result, reply};

#[worker::send]
pub async fn upload(State(env): State<worker::Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let form = form(req, 8 * 1024 * 1024).await?;
    let Some(worker::FormEntry::File(file)) = form.get("file") else {
        return Err(Failure::input());
    };
    let bytes = file.bytes().await?;
    let (mime, ext) = source::image(&bytes)?;
    let key = form
        .get_field("key")
        .unwrap_or_else(|| format!("media/{}.{}", random(16), ext));
    source::public_key(&key)?;

    let alt = form.get_field("alt").unwrap_or_default();

    if alt.len() > 4000 {
        return Err(Failure::input());
    }

    let location = reserve(&db, &key).await?;
    let size = bytes.len();
    let checksum = Sha256::digest(&bytes).to_vec();
    env.bucket("MEDIA")?
        .put(&location, bytes)
        .sha256(checksum)
        .execute()
        .await?;

    let id = random(16);
    let args = [
        json!(id),
        json!(key),
        json!(location),
        json!(alt),
        json!(mime),
        json!(size),
    ];
    let save = db.sql(
        "INSERT INTO assets
        (id,key,object_key,alt,mime,bytes,bucket,created_at)
        VALUES (?,?,?,?,?,?,'MEDIA',strftime('%Y-%m-%dT%H:%M:%fZ','now'))",
        &args,
    )?;
    let release = db.sql(
        "DELETE FROM asset_uploads WHERE location=?",
        &[json!(location)],
    )?;
    let claim = db.guard(
        "SELECT 1 FROM asset_uploads WHERE location=? AND abandoned=0",
        &[json!(location)],
    )?;

    db.commit(vec![
        claim,
        save,
        release,
        admin.audit(&db, "upload", "assets", &id)?,
    ])
    .await?;

    Ok(reply(
        201,
        json!({
            "id": id,
            "item": {
                "id": id,
                "key": key,
                "mime": mime,
                "bytes": size,
                "alt": alt,
                "url": format!("/api/assets/{key}")
            }
        }),
    ))
}
