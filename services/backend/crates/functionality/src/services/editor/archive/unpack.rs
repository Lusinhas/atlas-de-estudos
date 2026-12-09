use super::package::bounded;
use crate::models::editor::archive::{Manifest, table};
use atlas_interface::models::{Failure, Result};
use flate2::read::GzDecoder;
use std::collections::BTreeMap;
use std::io::Read;

const MAX: usize = 32 * 1024 * 1024;

pub(crate) fn unpack(bytes: &[u8]) -> Result<(Manifest, BTreeMap<String, Vec<u8>>)> {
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
        || manifest
            .files
            .keys()
            .any(|k| !table(k).is_ok_and(|t| t.independent() && t.section() == k))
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

#[cfg(test)]
mod tests {
    use super::unpack;
    use crate::models::editor::archive::{Manifest, table};
    use crate::services::editor::archive::package::Package;

    #[test]
    fn packages_without_volumes_keep_the_volume_limits() {
        let legacy = |count: usize| {
            let mut manifest = Manifest::new(table("subjects").unwrap(), "revision", 1);
            let rows: Vec<_> =
                (0..count).map(|n| serde_json::json!({"id": n})).collect();

            manifest.volume = None;

            let package = Package {
                manifest,
                rows: serde_json::to_vec(&rows).unwrap(),
                media: Default::default(),
            };

            unpack(&package.encode().unwrap())
        };

        assert!(legacy(64).is_ok());

        let Err(refused) = legacy(65) else {
            panic!("a 65-row legacy section must be refused");
        };

        assert_eq!((refused.0, refused.1), (413, "PACKAGE_TOO_LARGE"));
    }
}
