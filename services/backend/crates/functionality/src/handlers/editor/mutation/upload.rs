use axum::{
    extract::{Request, State},
    response::Response,
};
use serde_json::json;
use sha2::{Digest, Sha256};

use crate::queries::editor::media::{journal::reserve, upload::register};
use crate::services::accounts::access::authorize;
use crate::services::editor::media::source;
use atlas_infrastructure::queries::Db;
use atlas_infrastructure::services::crypto::random;
use atlas_interface::models::{Failure, Result, reply};
use atlas_interface::services::form;
use worker::{Env, FormEntry};

#[worker::send]
pub(crate) async fn upload(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize(&db, &req, &env).await?;
    let form = form(req, 8 * 1024 * 1024).await?;
    let Some(FormEntry::File(file)) = form.get("file") else {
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
    let asset = [
        json!(id),
        json!(key),
        json!(location),
        json!(alt),
        json!(mime),
        json!(size),
    ];
    let mut writes = Vec::from(register(&db, &asset, &location)?);

    writes.push(admin.audit(&db, "upload", "assets", &id)?);
    db.commit(writes).await?;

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
