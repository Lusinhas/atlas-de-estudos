use serde::de::IgnoredAny;
use serde_json::json;
use std::collections::BTreeMap;

use super::package::member_size;
use crate::models::editor::archive::{Manifest, Table};
use atlas_interface::response::{Failure, Result};

pub(crate) const ROWS: usize = 64;
pub(crate) const BYTES: usize = 8 * 1024 * 1024;

pub struct Part {
    start: usize,
    pub count: usize,
    json_bytes: usize,
    media_bytes: usize,
}

impl Part {
    pub fn new(start: usize) -> Self {
        Self {
            start,
            count: 0,
            json_bytes: 2,
            media_bytes: 0,
        }
    }

    pub fn split_before(&self, row_bytes: usize) -> bool {
        self.count > 0
            && (self.count >= ROWS
                || self.json_bytes + self.media_bytes + row_bytes > BYTES)
    }

    pub fn add(&mut self, length: usize, media: Option<(&str, usize)>) {
        self.json_bytes += length + usize::from(self.count > 0);
        if let Some((key, bytes)) = media {
            let path = format!("media/{key}");
            self.media_bytes += member_size(bytes);

            if tar::Header::new_ustar().set_path(&path).is_err() {
                self.media_bytes += member_size(path.len() + 1);
            }
        }

        self.count += 1;
    }

    pub fn describe(
        &self,
        t: Table,
        revision: &str,
        number: usize,
    ) -> serde_json::Value {
        let manifest = serde_json::to_vec(&Manifest::new(t, revision, number)).unwrap();
        let raw = 1024
            + member_size(manifest.len())
            + member_size(self.json_bytes)
            + self.media_bytes;
        let section = t.section();
        let offset = self.start;
        let count = self.count;
        let file = format!("atlas-{number:05}-{section}.tar.gz");
        let url = format!(
            "/api/admin/export/part?section={section}&offset={offset}&number={number}&count={count}&revision={revision}"
        );
        json!({
            "section": section,
            "number": number,
            "type": section,
            "table": t.name,
            "filename": file,
            "name": file,
            "url": url,
            "bytes": raw,
            "uncompressedBytes": raw,
            "count": count
        })
    }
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
    use super::Part;

    #[test]
    fn volume_limits_allow_the_boundary_and_keep_large_single_rows_together() {
        let mut part = Part::new(0);
        assert!(!part.split_before(9 * 1024 * 1024));
        part.add(10, None);
        assert!(!part.split_before(8 * 1024 * 1024 - 12));
        assert!(part.split_before(8 * 1024 * 1024 - 11));

        for _ in 1..63 {
            part.add(10, None);
        }
        assert!(!part.split_before(10));
        part.add(10, None);
        assert!(part.split_before(10));
    }
}
