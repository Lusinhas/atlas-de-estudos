use sha2::{Digest, Sha256};
use uuid::Uuid;
use worker::{Bucket, Conditional, D1Database, Env, Error, HttpMetadata};

use super::super::database::Rejected;
use super::shape::Asset;
use crate::features::media::{Upload, digest_matches, reserve};

pub async fn put(
    env: &Env,
    db: &D1Database,
    bucket: &Bucket,
    asset: &Asset<'_>,
) -> Result<String, Rejected> {
    let checksum = Sha256::digest(asset.bytes);
    if !digest_matches(&asset.key, &checksum) {
        return Err(Rejected::Invalid);
    }
    let pending = Upload {
        id: asset.id.clone(),
        key: asset.key.clone(),
        location: format!("@atlas/upload/{}", Uuid::new_v4()),
        bucket: env
            .var("R2_BUCKET")
            .ok()
            .map(|value| value.to_string())
            .unwrap_or_else(|| "atlas-media".into()),
        kind: asset.mime.clone(),
        size: asset.bytes.len(),
    };
    reserve(db, &pending).await.map_err(map)?;
    let written = bucket
        .put(&pending.location, asset.bytes.to_vec())
        .only_if(Conditional {
            etag_does_not_match: Some("*".into()),
            ..Default::default()
        })
        .http_metadata(HttpMetadata {
            content_type: Some(asset.mime.clone()),
            ..Default::default()
        })
        .sha256(checksum.to_vec())
        .execute()
        .await
        .map_err(map)?;

    match written {
        Some(object) if object.size() == asset.bytes.len() as u64 => {
            Ok(pending.location)
        }
        _ => Err(Rejected::Conflict),
    }
}

fn map(_: Error) -> Rejected {
    Rejected::Conflict
}
