use serde::de::IgnoredAny;

use super::part::{BYTES, ROWS};
use crate::models::editor::archive::Manifest;
use atlas_interface::models::{Failure, Result};
use flate2::{Compression, write::GzEncoder};
use std::collections::BTreeMap;
use std::io::Write;
use tar::{Builder, Header};

pub struct Package {
    pub manifest: Manifest,
    pub rows: Vec<u8>,
    pub media: BTreeMap<String, Vec<u8>>,
}

pub fn member_size(length: usize) -> usize {
    512 + length.div_ceil(512) * 512
}

impl Package {
    pub fn encode(self) -> Result<Vec<u8>> {
        let gz = GzEncoder::new(Vec::new(), Compression::fast());
        let mut tar = Builder::new(gz);
        let receipt =
            serde_json::to_vec(&self.manifest).map_err(|_| Failure::input())?;
        member(&mut tar, "manifest.json", &receipt)?;

        let path = self
            .manifest
            .files
            .values()
            .next()
            .ok_or_else(Failure::input)?;
        member(&mut tar, path, &self.rows)?;

        for (path, data) in self.media {
            member(&mut tar, &path, &data)?;
        }

        tar.into_inner()
            .and_then(|gz| gz.finish())
            .map_err(|_| Failure::input())
    }
}

fn member<W: Write>(tar: &mut Builder<W>, name: &str, bytes: &[u8]) -> Result<()> {
    let mut header = Header::new_ustar();
    header.set_size(bytes.len() as u64);
    header.set_mode(0o600);
    header.set_cksum();
    tar.append_data(&mut header, name, bytes)
        .map_err(|_| Failure::input())
}

pub(crate) fn bounded(
    manifest: &Manifest,
    files: &BTreeMap<String, Vec<u8>>,
) -> Result<()> {
    let bytes: usize = files.values().map(Vec::len).sum();

    if bytes > BYTES {
        return Err(oversized());
    }

    for path in manifest.files.values() {
        let rows: Vec<IgnoredAny> = files
            .get(path)
            .map(|raw| serde_json::from_slice(raw))
            .transpose()
            .map_err(|_| Failure::input())?
            .unwrap_or_default();

        if rows.len() > ROWS {
            return Err(oversized());
        }
    }

    Ok(())
}

fn oversized() -> Failure {
    Failure(
        413,
        "PACKAGE_TOO_LARGE",
        "Pacotes sem volumes aceitam até 64 registros por seção e 8 MiB. \
        Exporte o acervo de novo para receber os volumes.",
    )
}

#[cfg(test)]
mod tests {
    use flate2::read::GzDecoder;
    use std::io::Read;

    use super::Package;
    use crate::models::editor::archive::{Manifest, table};
    use crate::services::editor::archive::{part::Part, unpack::unpack};

    #[test]
    fn roundtrip_preserves_binary_and_reports_tar_length() {
        for key in ["a", &"x".repeat(140), &format!("{}/a.png", "z".repeat(110))] {
            check_media_volume(key);
        }
    }

    fn check_media_volume(key: &str) {
        let section = table("assets").unwrap();
        let path = format!("media/{key}");
        let rows = br#"[{"id":"a"}]"#.to_vec();
        let media = vec![0, 0, 127, 255];
        let package = Package {
            manifest: Manifest::new(section, "revision", 1),
            rows: rows.clone(),
            media: [(path.clone(), media.clone())].into(),
        };
        let archive = package.encode().unwrap();
        let mut inflated = Vec::new();
        GzDecoder::new(archive.as_slice())
            .read_to_end(&mut inflated)
            .unwrap();

        let mut part = Part::new(0);

        part.add(rows.len() - 2, Some((key, media.len())));

        let description = part.describe(section, "revision", 1);

        assert_eq!(description["uncompressedBytes"], inflated.len());
        let (_, decoded) = unpack(&archive).unwrap();

        assert_eq!(decoded["content/assets.json"], rows);
        assert_eq!(decoded[&path], media);
    }

    #[test]
    fn figure_measurements_keep_their_binary_precision() {
        let input = "0.9516682624816895";
        let value: serde_json::Value = serde_json::from_str(input).unwrap();

        assert_eq!(value.to_string(), input);
    }
}
