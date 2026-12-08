use super::{accepted, extended, jpeg, lossless, lossy, png, refusal};

const DIMENSIONS: &str = "Não foi possível ler as dimensões do ícone.";

const SQUARE: &str = "O ícone precisa ser quadrado.";

#[test]
fn jpeg_frames_are_found_after_tables_and_fill_bytes() {
    let icon = accepted(&jpeg(512, 512));

    assert_eq!((icon.mime, icon.side), ("image/jpeg", 512));
    assert!(icon.key.ends_with(".jpg"));
    assert_eq!(refusal(&jpeg(512, 384)), (400, SQUARE));
}

#[test]
fn webp_sizes_cover_lossy_lossless_and_extended_files() {
    for (bytes, side) in [
        (lossy(300, 300), 300),
        (lossless(640, 640), 640),
        (extended(1024, 1024), 1024),
    ] {
        let icon = accepted(&bytes);

        assert_eq!((icon.mime, icon.side), ("image/webp", side));
        assert!(icon.key.ends_with(".webp"));
    }

    assert_eq!(refusal(&lossless(640, 480)), (400, SQUARE));
}

#[test]
fn truncated_or_unknown_headers_are_refused() {
    let mut scanless = jpeg(512, 512);
    let mut unknown = lossy(300, 300);
    let mut unsigned = lossless(640, 640);
    let mut startless = lossy(300, 300);

    scanless.splice(2..2, [0xFF, 0xDA, 0x00, 0x02]);
    unknown[15] = b'Z';
    unsigned[20] = 0;
    startless[23] = 0;

    for bytes in [
        png(256, 256)[..20].to_vec(),
        jpeg(512, 512)[..30].to_vec(),
        scanless,
        unknown,
        unsigned,
        startless,
    ] {
        assert_eq!(refusal(&bytes), (400, DIMENSIONS));
    }
}
