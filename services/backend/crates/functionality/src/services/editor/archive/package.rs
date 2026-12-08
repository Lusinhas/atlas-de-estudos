use crate::models::editor::archive::Manifest;
use atlas_interface::response::{Failure, Result};
use flate2::{Compression, write::GzEncoder};
use std::collections::BTreeMap;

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
        let mut tar = tar::Builder::new(gz);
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

fn member<W: std::io::Write>(
    tar: &mut tar::Builder<W>,
    name: &str,
    bytes: &[u8],
) -> Result<()> {
    let mut header = tar::Header::new_ustar();
    header.set_size(bytes.len() as u64);
    header.set_mode(0o600);
    header.set_cksum();
    tar.append_data(&mut header, name, bytes)
        .map_err(|_| Failure::input())
}
