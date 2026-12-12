use serde_json::json;
use worker::D1PreparedStatement;

use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Failure, Result};

pub(crate) fn removable(db: &Db, name: &str, id: &str) -> Result<D1PreparedStatement> {
    db.guard(
        &format!("SELECT 1 WHERE NOT ({})", links(name)),
        &[json!(id)],
    )
}

pub(crate) async fn release(db: &Db, name: &str, id: &str) -> Result<()> {
    let Some(message) = refusal(name) else {
        return Ok(());
    };
    let query = format!("SELECT 1 AS linked WHERE {}", links(name));

    if db.one(&query, &[json!(id)]).await?.is_some() {
        return Err(Failure(409, "CONFLICT", message));
    }

    Ok(())
}

fn refusal(name: &str) -> Option<&'static str> {
    match name {
        "areas" => {
            Some("Mova as disciplinas e os assuntos antes de excluir a categoria.")
        }
        "courses" => {
            Some("Exclua as etapas e os vínculos de aulas antes da disciplina.")
        }
        "modules" => Some("Mova ou exclua as aulas antes de excluir a etapa."),
        _ => None,
    }
}

fn links(name: &str) -> String {
    let probes = dependents(name)
        .iter()
        .map(|probe| format!("EXISTS (SELECT 1 FROM {probe})"))
        .collect::<Vec<_>>();

    if probes.is_empty() {
        return "?1 IS NULL".into();
    }

    probes.join(" OR ")
}

fn dependents(name: &str) -> &'static [&'static str] {
    match name {
        "questions" => &["training_items WHERE question_id=?1"],
        "lessons" => &[
            "training_items WHERE lesson_id=?1",
            "course_lessons WHERE lesson_id=?1",
        ],
        "essays" => &[
            "essay_models WHERE prompt_id=?1",
            "training_items WHERE essay_prompt_id=?1",
        ],
        "exams" => &["questions WHERE exam_id=?1"],
        "assets" => &[
            "courses WHERE cover_asset_id=?1 OR icon_asset_id=?1",
            "areas WHERE icon_asset_id=?1",
            "lessons WHERE cover_asset_id=?1",
            "essay_prompts WHERE cover_asset_id=?1",
            "question_choices WHERE asset_id=?1",
            "training_tracks WHERE cover_asset_id=?1",
        ],
        "institutions" => &[
            "exams WHERE institution_id=?1",
            "essay_prompts WHERE institution_id=?1",
            "essay_models WHERE institution_id=?1",
        ],
        "areas" => &[
            "courses WHERE area=(SELECT slug FROM areas WHERE id=?1)",
            "subjects WHERE area=(SELECT slug FROM areas WHERE id=?1)",
        ],
        "courses" => &[
            "modules WHERE course_id=?1",
            "course_lessons WHERE course_id=?1",
        ],
        "modules" => &["lessons WHERE module_id=?1"],
        _ => &[],
    }
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use rusqlite::Connection;

    use super::{links, refusal};
    use crate::queries::fixture::database;

    const SECTIONS: [&str; 10] = [
        "questions",
        "lessons",
        "essays",
        "exams",
        "assets",
        "institutions",
        "areas",
        "courses",
        "modules",
        "subjects",
    ];

    const CURRICULUM: &str = "
        INSERT INTO areas(id,slug,name,position,created_at)
        VALUES ('exatas','exatas','Ciências Exatas',1,'2026'),
               ('vazia','vazia','Sem disciplinas',2,'2026');

        INSERT INTO courses(id,slug,title,area,position,created_at)
        VALUES ('algebra','algebra','Álgebra','exatas',1,'2026'),
               ('solta','solta','Sem etapas','exatas',2,'2026');

        INSERT INTO modules(id,course_id,slug,title,position,created_at)
        VALUES ('base','algebra','base','Base',1,'2026'),
               ('vazio','algebra','vazio','Vazio',2,'2026');

        INSERT INTO lessons(id,module_id,slug,title,content,created_at)
        VALUES ('a','base','a','A','[]','2026');
    ";

    fn linked(db: &Connection, name: &str, id: &str) -> bool {
        let query = format!("SELECT {}", links(name));

        db.query_row(&query, [id], |row| row.get(0)).unwrap()
    }

    #[test]
    fn every_probe_runs_against_the_schema_and_frees_unknown_records() {
        let db = database();

        for name in SECTIONS {
            assert!(!linked(&db, name, "ausente"), "{name}");
        }
    }

    #[test]
    fn curriculum_records_with_children_cannot_be_removed() {
        let db = database();

        db.execute_batch(CURRICULUM).unwrap();

        for (name, busy, free) in [
            ("areas", "exatas", "vazia"),
            ("courses", "algebra", "solta"),
            ("modules", "base", "vazio"),
        ] {
            assert!(linked(&db, name, busy), "{name} {busy}");
            assert!(!linked(&db, name, free), "{name} {free}");
        }
    }

    #[test]
    fn only_curriculum_sections_explain_the_refusal() {
        for name in ["areas", "courses", "modules"] {
            assert!(refusal(name).is_some(), "{name}");
        }

        for name in ["questions", "lessons", "assets", "subjects"] {
            assert!(refusal(name).is_none(), "{name}");
        }
    }
}
