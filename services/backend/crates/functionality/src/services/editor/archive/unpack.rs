use super::package::bounded;
use crate::models::editor::archive::{Manifest, table};
use atlas_interface::models::{Failure, Result};
use flate2::read::GzDecoder;
use std::collections::BTreeMap;
use std::io::Read;
use tar::Archive;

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

    let mut tar = Archive::new(&raw[..]);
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
    use flate2::{Compression, write::GzEncoder};

    use super::unpack;
    use crate::models::editor::archive::{Manifest, table};
    use crate::services::editor::archive::package::Package;
    use tar::{Builder, Header};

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

    fn volume(change: impl FnOnce(&mut Manifest)) -> Vec<u8> {
        let mut manifest = Manifest::new(table("subjects").unwrap(), "revision", 1);

        change(&mut manifest);

        let package = Package {
            manifest,
            rows: br#"[{"id":"a"}]"#.to_vec(),
            media: Default::default(),
        };

        package.encode().unwrap()
    }

    fn archive(entries: &[(&str, &[u8])]) -> Vec<u8> {
        let gz = GzEncoder::new(Vec::new(), Compression::fast());
        let mut tar = Builder::new(gz);

        for (name, data) in entries {
            let mut header = Header::new_old();
            header.as_old_mut().name[..name.len()].copy_from_slice(name.as_bytes());
            header.set_size(data.len() as u64);
            header.set_mode(0o600);
            header.set_cksum();
            tar.append(&header, *data).unwrap();
        }

        tar.into_inner().unwrap().finish().unwrap()
    }

    fn refused(bytes: &[u8]) -> (u16, &'static str) {
        let Err(error) = unpack(bytes) else {
            panic!("the package must be refused");
        };

        (error.0, error.1)
    }

    #[test]
    fn manifests_must_describe_one_known_independent_volume() {
        assert!(unpack(&volume(|_| ())).is_ok());

        let invalid = (400, "INVALID_INPUT");
        let changes: [fn(&mut Manifest); 5] = [
            |manifest| manifest.format = "zip".into(),
            |manifest| manifest.version = 2,
            |manifest| manifest.volume.as_mut().unwrap().number = 0,
            |manifest| manifest.volume.as_mut().unwrap().section = "areas".into(),
            |manifest| {
                manifest.files = [("tabelas".into(), "content/x.json".into())].into();
            },
        ];

        for change in changes {
            assert_eq!(refused(&volume(change)), invalid);
        }
    }

    #[test]
    fn archives_need_gzip_a_manifest_and_safe_unique_paths() {
        let section = table("subjects").unwrap();
        let manifest =
            serde_json::to_vec(&Manifest::new(section, "revision", 1)).unwrap();
        let rows: (&str, &[u8]) = ("content/subjects.json", b"[]");
        let invalid = (400, "INVALID_INPUT");

        assert!(unpack(&archive(&[("manifest.json", &manifest), rows])).is_ok());
        assert_eq!(refused(b"not a gzip stream"), invalid);
        assert_eq!(refused(&archive(&[rows])), invalid);

        for name in ["../escape.json", "content//a.json", "./content/./a.json"] {
            let entries = [("manifest.json", &manifest[..]), rows, (name, b"[]")];

            assert_eq!(refused(&archive(&entries)), invalid, "{name}");
        }

        let twice = [("manifest.json", &manifest[..]), rows, rows];

        assert_eq!(refused(&archive(&twice)), invalid);
    }
}
