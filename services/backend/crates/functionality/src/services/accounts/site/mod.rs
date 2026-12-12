pub(crate) mod fields;
pub(crate) mod image;
pub(crate) mod plan;
pub(crate) mod size;

#[cfg(all(test, not(target_arch = "wasm32")))]
pub(crate) mod samples {
    use base64::{Engine, engine::general_purpose::STANDARD};

    use super::image::{Image, decode};

    pub(crate) fn encoded(bytes: &[u8]) -> String {
        STANDARD.encode(bytes)
    }

    pub(crate) fn accepted(bytes: &[u8]) -> Image {
        decode(&encoded(bytes)).expect("accepted icon")
    }

    pub(crate) fn refusal(bytes: &[u8]) -> (u16, &'static str) {
        refused(&encoded(bytes))
    }

    pub(crate) fn refused(upload: &str) -> (u16, &'static str) {
        let failure = decode(upload).err().expect("refused icon");

        (failure.0, failure.2)
    }

    pub(crate) fn png(width: u32, height: u32) -> Vec<u8> {
        let mut bytes = b"\x89PNG\r\n\x1a\n\0\0\0\x0dIHDR".to_vec();

        bytes.extend(width.to_be_bytes());
        bytes.extend(height.to_be_bytes());
        bytes.extend([8, 6, 0, 0, 0, 0, 0, 0, 0]);
        bytes.extend(b"\0\0\0\0IEND\xaeB`\x82");
        bytes
    }

    pub(crate) fn jpeg(width: u16, height: u16) -> Vec<u8> {
        let mut bytes = vec![0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10];

        bytes.extend(b"JFIF\0\x01\x01\0\0\x01\0\x01\0\0");
        bytes.extend([0xFF, 0xC4, 0x00, 0x03, 0x00]);
        bytes.extend([0xFF, 0xFF, 0xC2, 0x00, 0x11, 0x08]);
        bytes.extend(height.to_be_bytes());
        bytes.extend(width.to_be_bytes());
        bytes.extend([0x03, 0x01, 0x22, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01]);
        bytes.extend([0xFF, 0xD9]);
        bytes
    }

    pub(crate) fn lossy(width: u16, height: u16) -> Vec<u8> {
        let mut frame = vec![0x10, 0x02, 0x00, 0x9D, 0x01, 0x2A];

        frame.extend(width.to_le_bytes());
        frame.extend(height.to_le_bytes());
        riff(b"VP8 ", &frame)
    }

    pub(crate) fn lossless(width: u32, height: u32) -> Vec<u8> {
        let bits = (width - 1) | ((height - 1) << 14);
        let mut payload = vec![0x2F];

        payload.extend(bits.to_le_bytes());
        riff(b"VP8L", &payload)
    }

    pub(crate) fn extended(width: u32, height: u32) -> Vec<u8> {
        let mut payload = vec![0x10, 0, 0, 0];

        payload.extend(&(width - 1).to_le_bytes()[..3]);
        payload.extend(&(height - 1).to_le_bytes()[..3]);
        riff(b"VP8X", &payload)
    }

    pub(crate) fn riff(kind: &[u8; 4], payload: &[u8]) -> Vec<u8> {
        let mut chunk = kind.to_vec();

        chunk.extend(u32::try_from(payload.len()).unwrap().to_le_bytes());
        chunk.extend(payload);

        let mut bytes = b"RIFF".to_vec();

        bytes.extend(u32::try_from(chunk.len() + 4).unwrap().to_le_bytes());
        bytes.extend(b"WEBP");
        bytes.extend(chunk);
        bytes
    }
}
