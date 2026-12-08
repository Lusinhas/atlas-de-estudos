use crate::features::archive::format::{
    Manifest, Package, Part, sections, table, unpack,
};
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
fn packages_without_volumes_keep_the_volume_limits() {
    let legacy = |count: usize| {
        let mut manifest = Manifest::new(table("subjects").unwrap(), "revision", 1);
        let rows: Vec<_> = (0..count).map(|n| serde_json::json!({"id": n})).collect();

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

#[test]
fn archive_catalog_only_contains_public_material() {
    for name in [
        "admin_users",
        "admin_sessions",
        "student_notebook",
        "student_notebook_usage",
        "site_identity",
        "site_icons",
        "lessonEdits",
    ] {
        assert!(table(name).is_err());
    }

    assert!(!table("assets").unwrap().projection().contains("object_key"));
    assert!(unpack(b"arbitrary file").is_err());
}

#[test]
fn selected_sections_follow_archive_order_and_resolve_table_names() {
    let chosen = sections(Some("essay_prompts,assets,essays")).unwrap();
    assert_eq!(
        chosen
            .iter()
            .map(|table| table.section())
            .collect::<Vec<_>>(),
        ["assets", "essays"]
    );
    assert_eq!(sections(None).unwrap()[0].name, "institutions");
    for rejected in ["", "assets,", "question_solutions", "unknown"] {
        assert!(sections(Some(rejected)).is_err());
    }
}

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

#[test]
fn figure_measurements_keep_their_binary_precision() {
    let input = "0.9516682624816895";
    let value: serde_json::Value = serde_json::from_str(input).unwrap();

    assert_eq!(value.to_string(), input);
}
