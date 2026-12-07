use serde_json::{Value, json};
use std::collections::{BTreeMap, BTreeSet};

use super::{database, run};
use crate::features::archive::format::table;
use crate::features::archive::intake::{Ledger, lookup::provision};

fn observed() -> Ledger {
    let mut ledger = Ledger::default();

    for (name, row) in [
        ("assets", json!({"id": "png", "mime": "image/png"})),
        ("assets", json!({"id": "svg", "mime": "image/svg+xml"})),
        (
            "areas",
            json!({"slug": "exatas", "icon_preset": "calculator"}),
        ),
        ("courses", json!({"area": "exatas", "icon_asset_id": "png"})),
        (
            "courses",
            json!({"area": "humanas", "icon_asset_id": "acervo"}),
        ),
        ("subjects", json!({"area": "biologicas"})),
        ("subjects", json!({"area": ""})),
    ] {
        ledger.observe(table(name).unwrap(), &row).unwrap();
    }

    ledger
}

#[test]
fn imports_refuse_the_icons_an_editor_would_refuse() {
    let mut ledger = observed();
    let courses = table("courses").unwrap();
    let both = json!({"icon_preset": "flask", "icon_asset_id": "png"});

    for row in [
        json!({"icon_asset_id": "svg"}),
        json!({"icon_preset": "dragao"}),
        both,
    ] {
        assert_eq!(ledger.observe(courses, &row).unwrap_err().0, 400);
    }

    let gif = BTreeMap::from([("acervo".to_owned(), json!("image/gif"))]);
    let webp = BTreeMap::from([("acervo".to_owned(), json!("image/webp"))]);

    assert_eq!(ledger.pending(), json!(["acervo"]));
    assert!(ledger.verify(&BTreeMap::new()).is_err());
    assert!(ledger.verify(&gif).is_err());
    assert!(ledger.verify(&webp).is_ok());
}

#[test]
fn imports_create_missing_categories_with_provisional_names() {
    let ledger = observed();
    let db = database();
    let existing = BTreeSet::from(["humanas".to_owned()]);

    assert_eq!(ledger.candidates(), json!(["biologicas", "humanas"]));
    db.execute_batch(
        "INSERT INTO areas(id,slug,name,position,created_at)
         VALUES ('humanas','humanas','Ciências Humanas',4,'2026')",
    )
    .unwrap();

    let created = ledger.provisional(&existing);
    let commands = created
        .iter()
        .map(|slug| provision(slug, "2026-12-07"))
        .collect::<Vec<_>>();

    assert_eq!(created, ["biologicas"]);
    run(&db, &commands);
    run(&db, &commands);

    let areas = "SELECT group_concat(slug||':'||name||':'||position, ' ')
        FROM (SELECT * FROM areas ORDER BY position)";
    let listed: String = db.query_row(areas, [], |row| row.get(0)).unwrap();

    assert_eq!(listed, "humanas:Ciências Humanas:4 biologicas:biologicas:5");
}

#[test]
fn packages_without_categories_or_icons_need_no_lookup() {
    let mut ledger = Ledger::default();
    let row = json!({"slug": "quimica", "area": "exatas"});

    ledger.observe(table("courses").unwrap(), &row).unwrap();
    assert_eq!(ledger.pending(), json!([]));
    assert_eq!(ledger.candidates(), json!(["exatas"]));
    assert!(ledger.verify(&BTreeMap::<String, Value>::new()).is_ok());
}
