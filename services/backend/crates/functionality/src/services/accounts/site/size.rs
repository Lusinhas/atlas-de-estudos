pub(crate) fn dimensions(bytes: &[u8], mime: &str) -> Option<(u32, u32)> {
    match mime {
        "image/png" => png(bytes),
        "image/jpeg" => jpeg(bytes),
        _ => webp(bytes),
    }
}

fn png(bytes: &[u8]) -> Option<(u32, u32)> {
    if bytes.get(12..16)? != b"IHDR" {
        return None;
    }

    Some((big(bytes, 16, 4)?, big(bytes, 20, 4)?))
}

fn jpeg(bytes: &[u8]) -> Option<(u32, u32)> {
    let mut at = 2;

    loop {
        let (marker, body) = segment(bytes, at)?;
        let length = big(bytes, body, 2)? as usize;

        if length < 2 {
            return None;
        }

        if frame(marker) {
            return Some((big(bytes, body + 5, 2)?, big(bytes, body + 3, 2)?));
        }

        at = body + length;
    }
}

fn segment(bytes: &[u8], mut at: usize) -> Option<(u8, usize)> {
    loop {
        if *bytes.get(at)? != 0xFF {
            return None;
        }

        let marker = *bytes.get(at + 1)?;

        match marker {
            0xFF => at += 1,
            0x01 | 0xD0..=0xD7 => at += 2,
            0xD8..=0xDA => return None,
            _ => return Some((marker, at + 2)),
        }
    }
}

fn frame(marker: u8) -> bool {
    matches!(marker, 0xC0..=0xCF) && !matches!(marker, 0xC4 | 0xC8 | 0xCC)
}

fn webp(bytes: &[u8]) -> Option<(u32, u32)> {
    match bytes.get(12..16)? {
        b"VP8 " => lossy(bytes),
        b"VP8L" => lossless(bytes),
        b"VP8X" => Some((little(bytes, 24, 3)? + 1, little(bytes, 27, 3)? + 1)),
        _ => None,
    }
}

fn lossy(bytes: &[u8]) -> Option<(u32, u32)> {
    if bytes.get(23..26)? != [0x9D, 0x01, 0x2A] {
        return None;
    }

    Some((
        little(bytes, 26, 2)? & 0x3FFF,
        little(bytes, 28, 2)? & 0x3FFF,
    ))
}

fn lossless(bytes: &[u8]) -> Option<(u32, u32)> {
    if *bytes.get(20)? != 0x2F {
        return None;
    }

    let bits = little(bytes, 21, 4)?;

    Some(((bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1))
}

fn big(bytes: &[u8], at: usize, width: usize) -> Option<u32> {
    Some(join(bytes.get(at..at + width)?.iter()))
}

fn little(bytes: &[u8], at: usize, width: usize) -> Option<u32> {
    Some(join(bytes.get(at..at + width)?.iter().rev()))
}

fn join<'a>(digits: impl Iterator<Item = &'a u8>) -> u32 {
    digits.fold(0, |value, byte| (value << 8) | u32::from(*byte))
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use crate::services::accounts::site::samples::{
        accepted, extended, jpeg, lossless, lossy, png, refusal,
    };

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
}
