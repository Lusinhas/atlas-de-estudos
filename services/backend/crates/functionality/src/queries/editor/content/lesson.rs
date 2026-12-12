use serde_json::Value;
use std::collections::BTreeMap;
use worker::D1PreparedStatement;

use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

const MATCH: &str = "
    SELECT source_key
    FROM lesson_studies
    WHERE source_key IN (?1, ?2)
    ORDER BY source_key IS NOT ?1
    LIMIT 1
";

pub(crate) const CREATE: &str = "
    INSERT INTO lesson_studies (source_key, document)
    SELECT coalesce(nullif(?1, ''), ?2), json_object('check', json(?3))
    WHERE NOT EXISTS (
        SELECT 1
        FROM lesson_studies
        WHERE source_key IN (?1, ?2)
    )
";

pub(crate) const RENAME: &str = "
    UPDATE lesson_studies
    SET source_key = ?2
    WHERE source_key = ?1
        AND ?1 <> ?2
        AND NOT EXISTS (SELECT 1 FROM lesson_studies WHERE source_key IN (?2, ?3))
        AND NOT EXISTS (
            SELECT 1 FROM lessons WHERE id <> ?4 AND ?1 IN (slug, source_key)
        )
";

pub(crate) const FORGET: &str = "
    DELETE FROM lesson_studies
    WHERE source_key IN (?1, ?2)
        AND NOT EXISTS (
            SELECT 1
            FROM lessons
            WHERE id <> ?3 AND lesson_studies.source_key IN (slug, source_key)
        )
";

pub(crate) fn forget(db: &Db, lesson: &Value) -> Result<D1PreparedStatement> {
    let [source, slug] = keys(&BTreeMap::new(), Some(lesson));

    db.sql(FORGET, &[source, slug, lesson["id"].clone()])
}

pub(crate) async fn read(db: &Db, lesson: &Value) -> Result<Value> {
    let row = db
        .one(&found(), &keys(&BTreeMap::new(), Some(lesson)))
        .await?;
    let text = row.as_ref().and_then(|row| row["found"].as_str());

    Ok(text
        .and_then(|text| serde_json::from_str(text).ok())
        .unwrap_or(Value::Null))
}

pub(crate) fn found() -> String {
    format!(
        "SELECT CASE WHEN json_valid(document) THEN json_extract(document, '$.check')
         END AS found
         FROM lesson_studies
         WHERE source_key = ({MATCH})"
    )
}

pub(crate) fn update(document: &str) -> String {
    format!(
        "UPDATE lesson_studies SET document = {document} WHERE source_key = ({MATCH})"
    )
}

pub(crate) fn keys(
    values: &BTreeMap<String, Value>,
    previous: Option<&Value>,
) -> [Value; 2] {
    let pick = |column: &str, field: &str| {
        values
            .get(column)
            .cloned()
            .or_else(|| previous.map(|record| record[field].clone()))
            .unwrap_or(Value::Null)
    };

    [pick("source_key", "sourceKey"), pick("slug", "slug")]
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use std::collections::BTreeMap;

    use rusqlite::{Connection, params_from_iter};
    use serde_json::{Value, json};

    use super::{CREATE, FORGET, RENAME, found, keys, update};
    use crate::queries::fixture;

    const SET: &str = "json_set(document, '$.check', json(?3))";

    const REMOVE: &str = "json_remove(document, '$.check')";

    fn database() -> Connection {
        fixture::database()
    }

    fn run(db: &Connection, sql: &str, args: &[Option<&str>]) {
        db.execute(sql, params_from_iter(args)).unwrap();
    }

    fn document(db: &Connection, key: &str) -> Option<Value> {
        let sql = "SELECT document FROM lesson_studies WHERE source_key = ?";
        let text: Option<String> = db.query_row(sql, [key], |row| row.get(0)).ok();

        text.map(|text| serde_json::from_str(&text).unwrap())
    }

    fn read(db: &Connection, source: Option<&str>, slug: &str) -> Value {
        let text: Option<String> = db
            .query_row(&found(), (source, slug), |row| row.get(0))
            .unwrap_or(None);

        text.map_or(Value::Null, |text| serde_json::from_str(&text).unwrap())
    }

    #[test]
    fn the_editor_uses_the_study_the_reader_prefers() {
        let db = database();

        db.execute_batch(
            r#"INSERT INTO lesson_studies VALUES
                ('fonte', '{"unit":1,"check":{"answer":"A"}}'),
                ('aula', '{"unit":2}')"#,
        )
        .unwrap();

        assert_eq!(read(&db, Some("fonte"), "aula"), json!({"answer": "A"}));
        assert_eq!(read(&db, None, "aula"), Value::Null);

        run(
            &db,
            &update(SET),
            &[Some("fonte"), Some("aula"), Some(r#"{"answer":"B"}"#)],
        );
        assert_eq!(
            document(&db, "fonte"),
            Some(json!({"unit": 1, "check": {"answer": "B"}}))
        );
        assert_eq!(document(&db, "aula"), Some(json!({"unit": 2})));

        run(&db, &update(REMOVE), &[Some("fonte"), Some("aula")]);
        assert_eq!(document(&db, "fonte"), Some(json!({"unit": 1})));
    }

    #[test]
    fn saving_a_check_creates_the_study_only_when_the_lesson_has_none() {
        let db = database();
        let check = Some(r#"{"answer":"A"}"#);

        run(&db, CREATE, &[None, Some("nova"), check]);
        run(&db, CREATE, &[Some(""), Some("vazia"), check]);
        run(&db, CREATE, &[Some("fonte"), Some("outra"), check]);
        run(
            &db,
            CREATE,
            &[None, Some("nova"), Some(r#"{"answer":"B"}"#)],
        );

        for key in ["nova", "vazia", "fonte"] {
            assert_eq!(
                document(&db, key),
                Some(json!({"check": {"answer": "A"}})),
                "{key}"
            );
        }

        assert_eq!(document(&db, "outra"), None);
    }

    #[test]
    fn every_reader_resolves_one_study_per_lesson() {
        let db = database();

        db.execute_batch(
            r#"PRAGMA foreign_keys = OFF;
            INSERT INTO lessons(id,module_id,slug,source_key,title,content,created_at)
                VALUES ('l1','m','a-slug','z-key','Aula','[]','2026-01-01'),
                       ('l2','m','so-slug',NULL,'Aula','[]','2026-01-01');
            INSERT INTO lesson_studies VALUES
                ('a-slug','"SLUG"'),('z-key','"KEY"'),('so-slug','"ONLY"');"#,
        )
        .unwrap();

        let sql = "SELECT lessonId, document FROM atlas_lesson_study ORDER BY lessonId";
        let mut statement = db.prepare(sql).unwrap();
        let rows: Vec<(String, String)> = statement
            .query_map([], |row| Ok((row.get(0)?, row.get(1)?)))
            .unwrap()
            .map(Result::unwrap)
            .collect();

        assert_eq!(
            rows,
            [
                ("l1".into(), r#""KEY""#.into()),
                ("l2".into(), r#""ONLY""#.into())
            ]
        );
    }

    #[test]
    fn renaming_a_lesson_carries_its_slug_study_and_deleting_drops_it() {
        let db = database();

        db.execute_batch(
            r#"PRAGMA foreign_keys = OFF;
            INSERT INTO lessons(id,module_id,slug,title,content,created_at)
                VALUES ('l1','m','nova','Aula','[]','2026-01-01'),
                       ('l2','m','comum','Aula','[]','2026-01-01');
            INSERT INTO lesson_studies VALUES ('antiga','{"unit":1}'),('comum','{}');"#,
        )
        .unwrap();

        run(
            &db,
            RENAME,
            &[Some("antiga"), Some("nova"), None, Some("l1")],
        );
        assert_eq!(document(&db, "nova"), Some(json!({"unit": 1})));
        assert_eq!(document(&db, "antiga"), None);

        run(
            &db,
            RENAME,
            &[Some("comum"), Some("outra"), None, Some("l1")],
        );
        assert_eq!(document(&db, "comum"), Some(json!({})));

        run(&db, FORGET, &[None, Some("comum"), Some("l1")]);
        assert_eq!(document(&db, "comum"), Some(json!({})));

        run(&db, FORGET, &[None, Some("nova"), Some("l1")]);
        assert_eq!(document(&db, "nova"), None);
    }

    #[test]
    fn the_study_keys_combine_the_saved_fields_with_the_stored_lesson() {
        let previous = json!({"sourceKey": "fonte", "slug": "antiga"});
        let mut values = BTreeMap::new();

        values.insert("slug".to_owned(), json!("nova"));

        assert_eq!(
            keys(&values, Some(&previous)),
            [json!("fonte"), json!("nova")]
        );
        assert_eq!(keys(&values, None), [Value::Null, json!("nova")]);
    }
}
