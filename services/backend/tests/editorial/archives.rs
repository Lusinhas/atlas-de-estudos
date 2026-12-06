use crate::features::archive::format::{Manifest, Package, Part, table, unpack};
use flate2::read::GzDecoder;
use std::io::Read;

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
fn archive_catalog_only_contains_public_material() {
    for name in [
        "admin_users",
        "admin_sessions",
        "vaults",
        "vault_records",
        "lessonEdits",
    ] {
        assert!(table(name).is_err());
    }

    assert!(!table("assets").unwrap().projection().contains("object_key"));
    assert!(unpack(b"arbitrary file").is_err());
}

#[test]
fn figure_measurements_keep_their_binary_precision() {
    let input = "0.9516682624816895";
    let value: serde_json::Value = serde_json::from_str(input).unwrap();

    assert_eq!(value.to_string(), input);
}
