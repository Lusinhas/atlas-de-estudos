use crate::models::editor::archive::Table;

type Link = (&'static str, &'static str);

pub fn required(table: Table) -> &'static [&'static str] {
    match table.name {
        "institutions" => &["slug", "name", "short_name"],
        "assets" => &["key", "bucket", "mime"],
        "areas" => &["slug", "name"],
        "subjects" => &["slug", "name", "area"],
        "courses" => &["slug", "title", "area"],
        "course_study_orders" => &["lessons"],
        "modules" => &["course_id", "slug", "title"],
        "exams" => &["institution_id", "year", "title", "metadata"],
        "questions" => &["exam_id", "number", "statement", "metadata"],
        "question_choices" => &["question_id", "letter", "content"],
        "question_solutions" => &["question_id", "steps", "parts"],
        "lessons" => &["module_id", "slug", "title", "content"],
        "lesson_studies" => &["document"],
        "essay_prompts" => &["slug", "year", "title", "theme", "context"],
        "essay_models" => &["slug", "year", "title", "theme", "content", "comments"],
        "essay_repertoires" => &["slug", "name", "uses"],
        "training_tracks" => &["slug", "title"],
        "training_stages" => &["track_id", "slug", "title"],
        "training_items" => &["stage_id", "kind"],
        _ => &[],
    }
}

pub fn links(table: Table) -> &'static [Link] {
    match table.name {
        "areas" => &[("icon_asset_id", "assets")],
        "courses" => &[("cover_asset_id", "assets"), ("icon_asset_id", "assets")],
        "modules" => &[("course_id", "courses")],
        "exams" => &[("institution_id", "institutions")],
        "questions" => &[
            ("exam_id", "exams"),
            ("subject_id", "subjects"),
            ("topic_id", "subjects"),
        ],
        "question_choices" => &[("question_id", "questions"), ("asset_id", "assets")],
        "question_solutions" => &[("question_id", "questions")],
        "lessons" => &[("module_id", "modules"), ("cover_asset_id", "assets")],
        "course_lessons" => &[("course_id", "courses"), ("lesson_id", "lessons")],
        "essay_prompts" => &[
            ("institution_id", "institutions"),
            ("cover_asset_id", "assets"),
        ],
        "essay_models" => &[("institution_id", "institutions")],
        "training_tracks" => &[("cover_asset_id", "assets")],
        "training_stages" => &[("track_id", "training_tracks")],
        "training_items" => &[
            ("stage_id", "training_stages"),
            ("lesson_id", "lessons"),
            ("question_id", "questions"),
            ("essay_prompt_id", "essay_prompts"),
        ],
        _ => &[],
    }
}

pub fn unique(table: Table) -> &'static [&'static str] {
    match table.name {
        "institutions" | "areas" | "subjects" | "courses" | "training_tracks" => {
            &["slug"]
        }
        "assets" => &["key", "source_path"],
        "exams" | "questions" => &["source_key"],
        "question_solutions" => &["question_id"],
        "lessons" | "essay_prompts" | "essay_models" | "essay_repertoires" => {
            &["slug", "source_key"]
        }
        _ => &[],
    }
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use rusqlite::Connection;
    use std::collections::BTreeSet;

    use super::{links, required, unique};
    use crate::models::editor::archive::{TABLES, Table, table};
    use crate::queries::fixture;

    fn column(db: &Connection, sql: &str, table: &str) -> BTreeSet<String> {
        let mut statement = db.prepare(sql).unwrap();

        statement
            .query_map([table], |row| row.get::<_, String>(0))
            .unwrap()
            .map(Result::unwrap)
            .collect()
    }

    fn mandatory(db: &Connection, t: Table) -> BTreeSet<String> {
        let sql = "SELECT name FROM pragma_table_info(?1)
            WHERE \"notnull\" AND dflt_value IS NULL AND name <> 'created_at'";
        let keys = t.keys.split(',').collect::<Vec<_>>();

        column(db, sql, t.name)
            .into_iter()
            .filter(|name| !keys.contains(&name.as_str()))
            .collect()
    }

    fn singles(db: &Connection, t: Table) -> BTreeSet<String> {
        let sql = "SELECT min(i.name) FROM pragma_index_list(?1) l
            JOIN pragma_index_info(l.name) i
            WHERE l.\"unique\" AND l.origin <> 'pk'
            GROUP BY l.name HAVING count(*) = 1";

        column(db, sql, t.name)
    }

    fn owned(values: &[&str]) -> BTreeSet<String> {
        values.iter().map(|value| (*value).to_owned()).collect()
    }

    #[test]
    fn the_import_rules_follow_the_migrated_schema() {
        let db = fixture::database();
        let foreign = "SELECT \"from\" || ':' || \"table\" || ':' || \"to\"
            FROM pragma_foreign_key_list(?1)";

        for &t in TABLES {
            let declared = links(t)
                .iter()
                .map(|(from, name)| {
                    format!("{from}:{name}:{}", table(name).unwrap().keys)
                })
                .collect::<BTreeSet<_>>();

            assert_eq!(declared, column(&db, foreign, t.name), "{}", t.name);
            assert_eq!(owned(required(t)), mandatory(&db, t), "{}", t.name);
            assert_eq!(owned(unique(t)), singles(&db, t), "{}", t.name);
        }
    }
}
