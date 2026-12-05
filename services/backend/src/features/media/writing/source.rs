use std::result::Result as StdResult;

use sha2::{Digest, Sha256};
use worker::{FormEntry, Request, Response, Result};

use crate::features::media::{mime, valid_key};
use crate::platform::{http::problem, input};

use super::keys::{digest_matches, image_kind};

pub(super) struct File {
    pub key: String,
    pub kind: String,
    pub bytes: Vec<u8>,
    pub checksum: Vec<u8>,
    pub alt: String,
}

pub(super) async fn read(
    req: &mut Request,
    id: &str,
) -> Result<StdResult<File, Response>> {
    let form = match input::form(req, 8 * 1024 * 1024).await? {
        Ok(form) => form,
        Err(response) => return Ok(Err(response)),
    };
    let Some(FormEntry::File(file)) = form.get("file") else {
        return Ok(Err(invalid()?));
    };
    let alt = form.get_field("alt").unwrap_or_default().trim().to_owned();

    if file.size() == 0
        || alt.chars().count() > 500
        || alt.chars().any(char::is_control)
    {
        return Ok(Err(invalid()?));
    }

    let bytes = file.bytes().await?;
    let label = file.type_().to_ascii_lowercase();
    let (key, kind) = if let Some(key) = form.get_field("key") {
        (key, mime(&label))
    } else if let Some((kind, extension)) = image_kind(&bytes) {
        (format!("media/{id}.{extension}"), kind)
    } else {
        return Ok(Err(invalid()?));
    };

    if !valid_key(&key) || key == "midia" || key.starts_with("midia/") {
        return Ok(Err(invalid()?));
    }

    let checksum = Sha256::digest(&bytes);
    if !digest_matches(&key, &checksum) {
        return Ok(Err(problem(
            400,
            "CONTENT_INTEGRITY",
            "O arquivo diverge da assinatura da mídia.",
        )?));
    }

    Ok(Ok(File {
        key,
        kind: kind.to_owned(),
        bytes,
        checksum: checksum.to_vec(),
        alt,
    }))
}

fn invalid() -> Result<Response> {
    problem(
        400,
        "INVALID_INPUT",
        "Envie uma imagem válida ou informe uma chave de mídia válida para o arquivo.",
    )
}
