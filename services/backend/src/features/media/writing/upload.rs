use serde_json::json;
use uuid::Uuid;
use worker::{Conditional, Env, HttpMetadata, Request, Response, Result};

use super::{journal, source};
use crate::features::{editor::auth::Session, media::url};
use crate::platform::http::problem;

pub async fn upload(
    mut req: Request,
    env: &Env,
    session: &Session,
) -> Result<Response> {
    let id = Uuid::new_v4().to_string();
    let source::File {
        key,
        kind,
        bytes,
        checksum,
        alt,
    } = match source::read(&mut req, &id).await? {
        Ok(value) => value,
        Err(response) => return Ok(response),
    };

    let db = env.d1("DB")?;
    if db
        .prepare("SELECT id FROM assets WHERE key=?")
        .bind(&[key.clone().into()])?
        .first::<String>(Some("id"))
        .await?
        .is_some()
    {
        return conflict();
    }

    let asset = journal::Upload {
        id,
        location: format!("@atlas/upload/{}", Uuid::new_v4()),
        bucket: env
            .var("R2_BUCKET")
            .ok()
            .map(|value| value.to_string())
            .unwrap_or_else(|| "atlas-media".into()),
        kind: kind.clone(),
        size: bytes.len(),
        key,
    };
    journal::reserve(&db, &asset).await?;
    let bucket = env.bucket("MEDIA")?;
    let created = bucket
        .put(&asset.location, bytes)
        .only_if(Conditional {
            etag_does_not_match: Some("*".into()),
            ..Default::default()
        })
        .http_metadata(HttpMetadata {
            content_type: Some(kind.clone()),
            ..Default::default()
        })
        .sha256(checksum)
        .execute()
        .await?;
    if created.is_none_or(|object| object.size() != asset.size as u64) {
        return conflict();
    }

    if !journal::publish(&db, &asset, session, &alt).await? {
        return conflict();
    }

    Ok(Response::from_json(&json!({"asset": {
        "id": asset.id,"key": asset.key,"url": url(&asset.key),"mime": kind,
        "bytes": asset.size,"alt": alt, "width": null,"height": null,
        "blurhash": null,"caption": null,"credit": null,"sourcePath": null,
    }}))?
    .with_status(201))
}

fn conflict() -> Result<Response> {
    problem(
        409,
        "ASSET_CONFLICT",
        "O cadastro da mídia contém uma chave conflitante.",
    )
}
