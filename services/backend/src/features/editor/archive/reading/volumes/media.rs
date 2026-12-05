use std::result::Result as StdResult;

use serde::Deserialize;
use worker::{Env, Error as WorkerError, Response, Result};

use super::super::super::format::Entries;
use super::volume::Row;
use crate::platform::http::problem;

#[derive(Deserialize)]
struct Media {
    path: String,
    bytes: usize,
}

pub(super) async fn media(
    env: &Env,
    rows: &[Row],
) -> Result<StdResult<Entries, Response>> {
    let mut files = Entries::new();
    for row in rows.iter().filter(|row| row.location.is_some()) {
        let asset: Media = serde_json::from_str(&row.record).map_err(|_| {
            WorkerError::RustError("invalid media export record".into())
        })?;
        let bucket = env.bucket("MEDIA")?;
        let object = bucket
            .get(row.location.as_deref().unwrap_or_default())
            .execute()
            .await?;
        let Some(object) = object.filter(|object| object.size() == asset.bytes as u64)
        else {
            return Ok(Err(problem(
                409,
                "CONFLICT",
                "Arquivo inscrito ausente ou divergente no R2.",
            )?));
        };
        if asset.bytes > 30 * 1024 * 1024 {
            return Ok(Err(problem(
                413,
                "PAYLOAD_TOO_LARGE",
                "A mídia excede o limite do volume.",
            )?));
        }
        let Some(body) = object.body() else {
            return Ok(Err(problem(
                409,
                "CONFLICT",
                "Não foi possível ler o objeto inscrito.",
            )?));
        };
        files.insert(asset.path, body.bytes().await?);
    }
    Ok(Ok(files))
}
