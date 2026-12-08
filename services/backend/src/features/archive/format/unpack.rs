use super::{Manifest, part};
use crate::transport::response::{Failure, Result};
use flate2::read::GzDecoder;
use serde::de::IgnoredAny;
use std::collections::BTreeMap;
use std::io::Read;

const MAX: usize = 32 * 1024 * 1024;

pub fn unpack(bytes: &[u8]) -> Result<(Manifest, BTreeMap<String, Vec<u8>>)> {
    let mut raw = Vec::new();
    GzDecoder::new(bytes)
        .take((MAX + 1) as u64)
        .read_to_end(&mut raw)
        .map_err(|_| Failure::input())?;

    if raw.len() > MAX {
        return Err(Failure::large());
    }

    let mut tar = tar::Archive::new(&raw[..]);
    let mut files = BTreeMap::new();

    for entry in tar.entries().map_err(|_| Failure::input())? {
        let mut entry = entry.map_err(|_| Failure::input())?;

        if entry.header().entry_type().is_dir() {
            continue;
        }

        if !entry.header().entry_type().is_file() || files.len() >= 8192 {
            return Err(Failure::input());
        }

        let path = entry.path().map_err(|_| Failure::input())?;
        let key = path
            .to_str()
            .ok_or_else(Failure::input)?
            .trim_start_matches("./")
            .to_string();

        if key
            .split('/')
            .any(|s| s == ".." || s == "." || s.is_empty())
            || key.contains('\\')
        {
            return Err(Failure::input());
        }

        let mut data = vec![];
        entry.read_to_end(&mut data).map_err(|_| Failure::input())?;

        if files.insert(key, data).is_some() {
            return Err(Failure::input());
        }
    }

    let manifest: Manifest = serde_json::from_slice(
        &files.remove("manifest.json").ok_or_else(Failure::input)?,
    )
    .map_err(|_| Failure::input())?;

    if manifest.format != "atlas-package"
        || manifest.version != 1
        || manifest.files.is_empty()
        || manifest.files.keys().any(|k| {
            !super::table(k).is_ok_and(|t| t.independent() && t.section() == k)
        })
    {
        return Err(Failure::input());
    }

    if manifest.volume.as_ref().is_some_and(|v| {
        v.number == 0
            || v.revision.is_empty()
            || manifest.files.len() != 1
            || !manifest.files.contains_key(&v.section)
    }) {
        return Err(Failure::input());
    }

    if manifest.volume.is_none() {
        bounded(&manifest, &files)?;
    }

    Ok((manifest, files))
}

fn bounded(manifest: &Manifest, files: &BTreeMap<String, Vec<u8>>) -> Result<()> {
    let bytes: usize = files.values().map(Vec::len).sum();

    if bytes > part::BYTES {
        return Err(oversized());
    }

    for path in manifest.files.values() {
        let rows: Vec<IgnoredAny> = files
            .get(path)
            .map(|raw| serde_json::from_slice(raw))
            .transpose()
            .map_err(|_| Failure::input())?
            .unwrap_or_default();

        if rows.len() > part::ROWS {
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
