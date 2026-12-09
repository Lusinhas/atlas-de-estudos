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

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use sha2::{Digest, Sha256};

    use super::{LIMIT, decode};
    use crate::services::accounts::site::samples::{
        accepted, encoded, png, refusal, refused,
    };

    const UNREADABLE: &str = "Envie o ícone como imagem em base64 ou como data URL.";

    const FORMAT: &str = "Envie o ícone em PNG, WebP ou JPEG.";

    const SQUARE: &str = "O ícone precisa ser quadrado.";

    const RANGE: &str = "O ícone precisa ter de 192 a 1024 pixels de lado.";

    const OVERSIZED: &str = "O ícone pode ter no máximo 512 KB.";

    #[test]
    fn data_urls_and_plain_base64_name_the_icon_by_its_content() {
        let bytes = png(256, 256);
        let plain = accepted(&bytes);
        let url =
            decode(&format!("data:image/png;base64,{}", encoded(&bytes))).unwrap();
        let digest = hex::encode(Sha256::digest(&bytes));

        assert_eq!(plain.key, format!("{digest}.png"));
        assert_eq!(url.key, plain.key);
        assert_eq!((plain.mime, plain.side), ("image/png", 256));
        assert_eq!(plain.digest, Sha256::digest(&bytes).to_vec());
        assert_eq!(plain.bytes, bytes);
    }

    #[test]
    fn the_type_comes_from_the_bytes_and_not_from_the_declared_mime() {
        let svg = b"<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'/>";
        let disguised = format!("data:image/png;base64,{}", encoded(svg));
        let declared = format!("data:image/svg+xml;base64,{}", encoded(&png(256, 256)));

        assert_eq!(refused(&disguised), (400, FORMAT));
        assert_eq!(decode(&declared).unwrap().mime, "image/png");

        for bytes in [&svg[..], b"GIF89a\x00\x01\x00\x01", b"plain text"] {
            assert_eq!(refusal(bytes), (400, FORMAT));
        }
    }

    #[test]
    fn icons_are_square_and_between_192_and_1024_pixels() {
        for side in [192, 1024] {
            assert_eq!(accepted(&png(side, side)).side, side);
        }

        assert_eq!(refusal(&png(256, 255)), (400, SQUARE));
        assert_eq!(refusal(&png(191, 191)), (400, RANGE));
        assert_eq!(refusal(&png(1025, 1025)), (400, RANGE));
    }

    #[test]
    fn icons_up_to_512_kb_are_accepted_and_larger_ones_are_refused() {
        let mut bytes = png(256, 256);

        bytes.resize(LIMIT, 0);
        assert_eq!(accepted(&bytes).bytes.len(), LIMIT);

        bytes.push(0);
        assert_eq!(refusal(&bytes), (413, OVERSIZED));
        assert_eq!(
            refused(&"A".repeat(LIMIT.div_ceil(3) * 4 + 4)),
            (413, OVERSIZED)
        );
    }

    #[test]
    fn malformed_uploads_are_refused_before_reading_the_image() {
        for upload in ["not base64!", "data:image/png,iVBORw0KGgo=", "iVBORw0KGgo"] {
            assert_eq!(refused(upload), (400, UNREADABLE), "{upload}");
        }
    }
}
