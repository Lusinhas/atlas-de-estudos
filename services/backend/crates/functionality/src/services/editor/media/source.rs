use atlas_interface::models::{Failure, Result};

pub fn public_key(key: &str) -> Result<&str> {
    if key.len() > 512
        || key.starts_with('@')
        || !key.split('/').all(|p| {
            !p.is_empty()
                && p != "."
                && p != ".."
                && p.bytes()
                    .all(|b| b.is_ascii_alphanumeric() || b"-_.".contains(&b))
        })
    {
        return Err(Failure::input());
    }

    Ok(key)
}

pub fn image(bytes: &[u8]) -> Result<(&'static str, &'static str)> {
    if bytes.starts_with(b"\x89PNG\r\n\x1a\n") {
        Ok(("image/png", "png"))
    } else if bytes.starts_with(b"\xff\xd8\xff") {
        Ok(("image/jpeg", "jpg"))
    } else if bytes.starts_with(b"RIFF") && bytes.get(8..12) == Some(b"WEBP") {
        Ok(("image/webp", "webp"))
    } else {
        Err(Failure::input())
    }
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use super::{image, public_key};

    #[test]
    fn uploads_accept_only_png_jpeg_and_webp_signatures() {
        let png = b"\x89PNG\r\n\x1a\n rest";
        let jpeg = b"\xff\xd8\xff\xe0 rest";
        let webp = b"RIFF\x00\x00\x00\x00WEBPVP8 ";

        assert_eq!(image(png).unwrap(), ("image/png", "png"));
        assert_eq!(image(jpeg).unwrap(), ("image/jpeg", "jpg"));
        assert_eq!(image(webp).unwrap(), ("image/webp", "webp"));

        for bytes in [
            &b"GIF89a"[..],
            b"RIFF\x00\x00\x00\x00WAVE",
            b"RIFF",
            b"<svg xmlns='http://www.w3.org/2000/svg'/>",
            b"",
        ] {
            assert_eq!(image(bytes).unwrap_err().1, "INVALID_INPUT");
        }
    }

    #[test]
    fn public_keys_are_relative_paths_of_safe_segments() {
        let longest = format!("media/{}", "a".repeat(506));

        for key in ["media/frasco.png", "a/b-c_d.e/f", longest.as_str()] {
            assert_eq!(public_key(key).unwrap(), key);
        }

        let long = format!("media/{}", "a".repeat(507));

        for key in [
            "",
            "/media/a.png",
            "media//a.png",
            "media/../a.png",
            "./a.png",
            "@media/a.png",
            "media/a b.png",
            "media/á.png",
            "media/a.png?x=1",
            long.as_str(),
        ] {
            assert!(public_key(key).is_err(), "{key}");
        }
    }
}
