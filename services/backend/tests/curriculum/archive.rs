use rusqlite::Connection;
use serde_json::{Value, json};

use super::{database, run};
use crate::features::archive::format::table;
use crate::features::archive::restore::{mutation::commands, normalize};

const DATE: &str = "2026-12-07T00:00:00.000Z";

const SOURCE: &str = "
    INSERT INTO areas(id,slug,name,position,icon_preset,created_at)
    VALUES ('exatas','exatas','Ciências Exatas',2,'calculator','2026');

    INSERT INTO areas(id,slug,name,position,icon_asset_id,created_at)
    VALUES ('humanas','humanas','Ciências Humanas',1,'icone','2026');

    INSERT INTO courses(id,slug,title,area,created_at,icon_preset)
    VALUES ('quimica','quimica','Química','exatas','2026','flask');

    INSERT INTO courses(id,slug,title,area,created_at,icon_asset_id)
    VALUES ('historia','historia','História','humanas','2026','icone');

    INSERT INTO courses(id,slug,title,area,created_at)
    VALUES ('filosofia','filosofia','Filosofia','humanas','2026');
";

#[test]
fn categories_and_course_icons_survive_an_archive_round_trip() {
    let source = database();
    let target = database();

    source.execute_batch(SOURCE).unwrap();

    for name in ["areas", "courses"] {
        restore(&target, name, &export(&source, name));
        assert_eq!(export(&target, name), export(&source, name), "{name}");
    }

    let courses = export(&source, "courses");

    assert_eq!(courses[0]["iconPreset"], Value::Null);
    assert_eq!(courses[1]["iconAssetId"], "icone");
    assert_eq!(courses[2]["iconPreset"], "flask");
    assert_eq!(export(&source, "areas")[0]["iconPreset"], "calculator");
}

#[test]
fn older_packages_without_icon_columns_keep_the_stored_icons() {
    let db = database();
    let legacy = [
        legacy("quimica", "Química geral"),
        legacy("fisica", "Física"),
    ];

    db.execute_batch(SOURCE).unwrap();
    restore(&db, "courses", &legacy);

    let courses = export(&db, "courses");
    let (fisica, quimica) = (&courses[1], &courses[3]);

    assert_eq!(fisica["title"], "Física");
    assert_eq!(fisica["iconPreset"], Value::Null);
    assert_eq!(fisica["iconAssetId"], Value::Null);
    assert_eq!(quimica["title"], "Química geral");
    assert_eq!(quimica["iconPreset"], "flask");
}

fn legacy(slug: &str, title: &str) -> Value {
    json!({"id": slug, "slug": slug, "title": title, "area": "exatas"})
}

fn export(db: &Connection, name: &str) -> Vec<Value> {
    let t = table(name).unwrap();
    let sql = format!(
        "SELECT {} FROM {} ORDER BY {}",
        t.projection(),
        t.name,
        t.order()
    );
    let mut statement = db.prepare(&sql).unwrap();

    statement
        .query_map([], |row| row.get::<_, String>(0))
        .unwrap()
        .map(|text| serde_json::from_str(&text.unwrap()).unwrap())
        .collect()
}

fn restore(db: &Connection, name: &str, rows: &[Value]) {
    let t = table(name).unwrap();

    for source in rows {
        let row = normalize(t, source, DATE).unwrap();
        run(db, &commands(t, &row, None));
    }
}
