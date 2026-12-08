use sha2::{Digest, Sha256};

use super::super::icon::{LIMIT, decode};
use super::{accepted, encoded, png, refusal, refused};

const UNREADABLE: &str = "Envie o ícone como imagem em base64 ou como data URL.";

const FORMAT: &str = "Envie o ícone em PNG, WebP ou JPEG.";

const SQUARE: &str = "O ícone precisa ser quadrado.";

const RANGE: &str = "O ícone precisa ter de 192 a 1024 pixels de lado.";

const OVERSIZED: &str = "O ícone pode ter no máximo 512 KB.";

#[test]
fn data_urls_and_plain_base64_name_the_icon_by_its_content() {
    let bytes = png(256, 256);
    let plain = accepted(&bytes);
    let url = decode(&format!("data:image/png;base64,{}", encoded(&bytes))).unwrap();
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
