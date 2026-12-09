use std::ops::RangeInclusive;

use base64::{Engine, engine::general_purpose::STANDARD};
use sha2::{Digest, Sha256};

use crate::services::accounts::site::size;
use crate::services::editor::media::source::image as sniff;
use atlas_interface::response::{Failure, Result};

pub(crate) const LIMIT: usize = 512 * 1024;

const SIDES: RangeInclusive<u32> = 192..=1024;

const UNREADABLE: &str = "Envie o ícone como imagem em base64 ou como data URL.";

const FORMAT: &str = "Envie o ícone em PNG, WebP ou JPEG.";

const DIMENSIONS: &str = "Não foi possível ler as dimensões do ícone.";

const SQUARE: &str = "O ícone precisa ser quadrado.";

const RANGE: &str = "O ícone precisa ter de 192 a 1024 pixels de lado.";

pub(crate) struct Image {
    pub(crate) key: String,
    pub(crate) mime: &'static str,
    pub(crate) side: u32,
    pub(crate) digest: Vec<u8>,
    pub(crate) bytes: Vec<u8>,
}

pub(crate) fn decode(upload: &str) -> Result<Image> {
    let encoded = payload(upload)?;

    if encoded.len() > LIMIT.div_ceil(3) * 4 {
        return Err(oversized());
    }

    let bytes = STANDARD
        .decode(encoded)
        .map_err(|_| Failure::invalid(UNREADABLE))?;

    if bytes.len() > LIMIT {
        return Err(oversized());
    }

    let (mime, extension) = sniff(&bytes).map_err(|_| Failure::invalid(FORMAT))?;
    let side = measure(&bytes, mime)?;
    let digest = Sha256::digest(&bytes).to_vec();
    let key = format!("{}.{extension}", hex::encode(&digest));

    Ok(Image {
        key,
        mime,
        side,
        digest,
        bytes,
    })
}

fn payload(upload: &str) -> Result<&str> {
    let Some(header) = upload.strip_prefix("data:") else {
        return Ok(upload);
    };

    header
        .split_once(";base64,")
        .map(|(_, data)| data)
        .ok_or_else(|| Failure::invalid(UNREADABLE))
}

fn measure(bytes: &[u8], mime: &str) -> Result<u32> {
    let (width, height) =
        size::dimensions(bytes, mime).ok_or_else(|| Failure::invalid(DIMENSIONS))?;

    if width != height {
        return Err(Failure::invalid(SQUARE));
    }

    if !SIDES.contains(&width) {
        return Err(Failure::invalid(RANGE));
    }

    Ok(width)
}

fn oversized() -> Failure {
    Failure(
        413,
        "PAYLOAD_TOO_LARGE",
        "O ícone pode ter no máximo 512 KB.",
    )
}
