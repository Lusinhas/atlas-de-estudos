use std::result::Result as StdResult;

use sha2::{Digest, Sha256};
use worker::{FormEntry, Request, Response, Result};

use crate::features::media::{mime, valid_key};
use crate::platform::{http::problem, input};

type File = (String, String, Vec<u8>, Vec<u8>);

pub(super) async fn read(req: &mut Request) -> Result<StdResult<File, Response>> {
    let form = match input::form(req, 8 * 1024 * 1024).await? {
        Ok(form) => form,
        Err(response) => return Ok(Err(response)),
    };
    let (Some(key), Some(FormEntry::File(file))) =
        (form.get_field("key"), form.get("file"))
    else {
        return Ok(Err(invalid()?));
    };
    if !valid_key(&key)
        || key == "midia"
        || key.starts_with("midia/")
        || file.size() == 0
    {
        return Ok(Err(invalid()?));
    }

    let label = file.type_().to_ascii_lowercase();
    let kind = mime(&label);
    let bytes = file.bytes().await?;
    let checksum = Sha256::digest(&bytes);
    if !digest_matches(&key, &checksum) {
        return Ok(Err(problem(
            400,
            "CONTENT_INTEGRITY",
            "O arquivo diverge da assinatura da mídia.",
        )?));
    }

    Ok(Ok((key, kind.to_owned(), bytes, checksum.to_vec())))
}

pub(crate) fn digest_matches(key: &str, checksum: &[u8]) -> bool {
    let Some(value) = key
        .strip_prefix("media/")
        .and_then(|key| key.strip_suffix(".webp"))
    else {
        return true;
    };
    if value.len() != 24
        || !value
            .bytes()
            .all(|b| b.is_ascii_digit() || (b'a'..=b'f').contains(&b))
    {
        return true;
    }

    let signature = checksum
        .iter()
        .take(12)
        .map(|byte| format!("{byte:02x}"))
        .collect::<String>();
    signature == value
}

fn invalid() -> Result<Response> {
    problem(
        400,
        "INVALID_INPUT",
        "Envie um arquivo e uma chave de mídia válida.",
    )
}
