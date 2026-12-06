use super::{Table, member_size};
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::collections::BTreeMap;

#[derive(Serialize, Deserialize)]
pub struct Manifest {
    pub format: String,
    pub version: u16,
    pub files: BTreeMap<String, String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub volume: Option<Volume>,
}

#[derive(Serialize, Deserialize)]
pub struct Volume {
    pub revision: String,
    pub number: usize,
    pub section: String,
}

impl Manifest {
    pub fn new(table: Table, revision: &str, number: usize) -> Self {
        let section = table.section().to_owned();
        let path = format!("content/{section}.json");
        Self {
            format: "atlas-package".into(),
            version: 1,
            files: [(section.clone(), path)].into(),
            volume: Some(Volume {
                revision: revision.into(),
                section,
                number,
            }),
        }
    }
}

pub struct Part {
    pub start: usize,
    pub count: usize,
    pub json_bytes: usize,
    pub media_bytes: usize,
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
