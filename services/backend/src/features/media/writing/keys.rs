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

    prefix(checksum) == value
}

pub(super) fn image_kind(bytes: &[u8]) -> Option<(&'static str, &'static str)> {
    if bytes.starts_with(b"\x89PNG\r\n\x1a\n") && bytes.get(12..16) == Some(b"IHDR") {
        return Some(("image/png", "png"));
    }
    if bytes.starts_with(b"\xff\xd8\xff") {
        return Some(("image/jpeg", "jpg"));
    }
    if bytes.starts_with(b"RIFF") && bytes.get(8..12) == Some(b"WEBP") {
        return Some(("image/webp", "webp"));
    }

    None
}

fn prefix(checksum: &[u8]) -> String {
    checksum
        .iter()
        .take(12)
        .map(|byte| format!("{byte:02x}"))
        .collect()
}
