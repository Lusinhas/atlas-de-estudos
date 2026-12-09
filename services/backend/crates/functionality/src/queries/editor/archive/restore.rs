use serde_json::{Value, json};
use worker::D1PreparedStatement;

use crate::models::editor::archive::Table;
use atlas_infrastructure::queries::Db;
use atlas_infrastructure::services::crypto::hash;
use atlas_interface::models::Result;

pub type Command = (String, Vec<Value>);

pub const IMAGES: &str = "SELECT id AS key,mime AS value FROM assets
    WHERE id IN (SELECT value FROM json_each(?))";

pub const AREAS: &str = "SELECT slug AS key,slug AS value FROM areas
    WHERE slug IN (SELECT value FROM json_each(?))";

const PROVISIONAL: &str = "INSERT INTO areas (id, slug, name, position, created_at)
    SELECT ?1, ?2, ?2, (SELECT coalesce(max(position), 0) + 1 FROM areas), ?3
    WHERE NOT EXISTS (SELECT 1 FROM areas WHERE slug = ?2)";

pub fn provision(slug: &str, date: &str) -> Command {
    let id = hash(format!("areas:{slug}").as_bytes());

    (
        PROVISIONAL.to_owned(),
        vec![json!(id), json!(slug), json!(date)],
    )
}

pub fn upsert(
    db: &Db,
    t: Table,
    row: &Value,
    location: Option<&str>,
) -> Result<Vec<D1PreparedStatement>> {
    commands(t, row, location)
        .iter()
        .map(|(sql, args)| db.sql(sql, args))
        .collect()
}

pub fn commands(t: Table, row: &Value, location: Option<&str>) -> Vec<Command> {
    let cols = columns(t, row, location.is_some());
    let keys = t.keys.split(',').collect::<Vec<_>>();
    let value = |c: &&str| match *c {
        "object_key" => json!(location),
        name => row[name].clone(),
    };
    let bind = |names: &[&str]| names.iter().chain(&keys).map(value).collect();
    let condition = assign(&keys, " AND ");
    let updates = cols
        .iter()
        .filter(|c| !keys.contains(c))
        .copied()
        .collect::<Vec<_>>();
    let mut writes = vec![];

    if !updates.is_empty() {
        let fields = assign(&updates, ",");
        let sql = format!("UPDATE {} SET {fields} WHERE {condition}", t.name);
        writes.push((sql, bind(&updates)));
    }

    writes.push((insert(t, &cols, &condition), bind(&cols)));
    writes
}

fn columns(t: Table, row: &Value, located: bool) -> Vec<&'static str> {
    let mut cols = t
        .columns
        .split_whitespace()
        .filter(|c| row.get(c).is_some())
        .collect::<Vec<_>>();

    if located {
        cols.push("object_key");
    }

    cols
}

fn assign(columns: &[&str], separator: &str) -> String {
    columns
        .iter()
        .map(|c| format!("{c}=?"))
        .collect::<Vec<_>>()
        .join(separator)
}

fn insert(t: Table, cols: &[&str], condition: &str) -> String {
    format!(
        "INSERT INTO {} ({}) SELECT {} WHERE NOT
        EXISTS (SELECT 1 FROM {} WHERE {condition})",
        t.name,
        cols.join(","),
        vec!["?"; cols.len()].join(","),
        t.name
    )
}

#[cfg(all(test, not(target_arch = "wasm32")))]
pub(crate) mod tests {
    use rusqlite::{Connection, params_from_iter, types::Value as Sql};
    use serde_json::{Value, json};

    use super::{Command, commands};
    use crate::models::editor::archive::table;
    use crate::queries::fixture;
    use crate::services::editor::intake::normalize;

    const ASSET: &str = "INSERT INTO assets(id,key,bucket,mime,alt,created_at)
        VALUES ('icone','media/icone.png','MEDIA','image/png','Frasco','2026')";

    pub(crate) fn database() -> Connection {
        let db = fixture::database();

        db.execute_batch(ASSET).unwrap();
        db
    }

    pub(crate) fn run(db: &Connection, commands: &[Command]) {
        for (sql, args) in commands {
            db.execute(sql, params_from_iter(args.iter().map(bind)))
                .unwrap();
        }
    }

    fn bind(value: &Value) -> Sql {
        match value {
            Value::Null => Sql::Null,
            Value::Bool(flag) => Sql::Integer(i64::from(*flag)),
            Value::Number(number) => number
                .as_i64()
                .map_or_else(|| Sql::Real(number.as_f64().unwrap()), Sql::Integer),
            Value::String(text) => Sql::Text(text.clone()),
            other => Sql::Text(other.to_string()),
        }
    }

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
}
