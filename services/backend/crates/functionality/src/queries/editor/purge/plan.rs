use worker::D1PreparedStatement;

use super::bank::{ESSAYS, EXAMS, INSTITUTIONS, QUESTIONS};
use super::curriculum::{AREAS, COURSES, LESSONS, MODULES};
use super::media::ASSETS;
use crate::models::editor::records::Section;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

pub(crate) type Stage = (&'static str, &'static [&'static str]);

pub(crate) fn count(section: Section) -> String {
    format!("SELECT count(*) AS total FROM {}", section.table)
}

pub(crate) fn purge(db: &Db, section: Section) -> Result<Vec<D1PreparedStatement>> {
    statements(section.name)
        .iter()
        .map(|sql| db.sql(sql, &[]))
        .collect()
}

fn statements(name: &str) -> Vec<String> {
    let stages = stages(name);
    let mut statements: Vec<String> = stages
        .iter()
        .flat_map(|(_, steps)| steps.iter().map(|step| (*step).to_owned()))
        .collect();

    statements.push(revisions(stages));
    statements
}

fn stages(name: &str) -> &'static [Stage] {
    match name {
        "lessons" => &[LESSONS],
        "modules" => &[LESSONS, MODULES],
        "courses" => &[LESSONS, MODULES, COURSES],
        "areas" => &[LESSONS, MODULES, COURSES, AREAS],
        "questions" => &[QUESTIONS],
        "exams" => &[QUESTIONS, EXAMS],
        "institutions" => &[QUESTIONS, EXAMS, INSTITUTIONS],
        "essays" => &[ESSAYS],
        "assets" => &[ASSETS],
        _ => &[],
    }
}

fn revisions(stages: &[Stage]) -> String {
    let resources = stages
        .iter()
        .map(|(resource, _)| format!("'{resource}'"))
        .collect::<Vec<_>>()
        .join(", ");

    format!("DELETE FROM editorial_revisions WHERE resource IN ({resources})")
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use rusqlite::Connection;

    use super::{count, statements};
    use crate::models::editor::records::{names, section};
    use crate::queries::fixture::database;

    const GRAPH: &str = "
        INSERT INTO assets(id,key,bucket,mime,object_key,created_at)
        VALUES ('capa','media/capa.png','MEDIA','image/png','objetos/capa.png','2026'),
               ('icone','media/icone.png','MEDIA','image/png',NULL,'2026');

        INSERT INTO institutions(id,slug,name,short_name,created_at)
        VALUES ('banca','banca','Banca local','BL','2026');

        INSERT INTO areas(id,slug,name,icon_asset_id,created_at)
        VALUES ('exatas','exatas','Ciências Exatas','icone','2026');

        INSERT INTO subjects(id,slug,name,area,created_at)
        VALUES ('algebra','algebra','Álgebra','exatas','2026');

        INSERT INTO courses(id,slug,title,area,cover_asset_id,icon_asset_id,created_at)
        VALUES ('mat','mat','Matemática','exatas','capa','icone','2026');

        INSERT INTO course_study_orders VALUES ('mat','[\"fracoes\"]');

        INSERT INTO modules(id,course_id,slug,title,created_at)
        VALUES ('base','mat','base','Base','2026');

        INSERT INTO lessons(id,module_id,slug,title,content,cover_asset_id,created_at)
        VALUES ('fracoes','base','fracoes','Frações','[]','capa','2026');

        INSERT INTO course_lessons(course_id,lesson_id) VALUES ('mat','fracoes');

        INSERT INTO lesson_studies VALUES ('fracoes','{}');

        INSERT INTO exams(id,institution_id,year,title,metadata,created_at)
        VALUES ('prova','banca',2026,'Prova 2026','{}','2026');

        INSERT INTO questions(id,exam_id,number,subject_id,topic_id,statement,
                              metadata,created_at)
        VALUES ('q1','prova',1,'algebra','algebra','[]','{}','2026');

        INSERT INTO question_choices(id,question_id,letter,content,asset_id)
        VALUES ('q1a','q1','A','[]','capa');

        INSERT INTO question_solutions(id,question_id,steps,parts,created_at)
        VALUES ('q1s','q1','[]','[]','2026');

        INSERT INTO essay_prompts(id,slug,institution_id,year,title,theme,context,
                                  cover_asset_id,created_at)
        VALUES ('tema','tema','banca',2026,'Tema','Tema','[]','capa','2026');

        INSERT INTO essay_models(id,slug,prompt_id,institution_id,year,title,theme,
                                 content,comments,created_at)
        VALUES ('modelo','modelo','tema','banca',2026,'Modelo','Tema','[]','[]','2026');

        INSERT INTO training_tracks(id,slug,title,area,cover_asset_id,created_at)
        VALUES ('trilha','trilha','Trilha','exatas','capa','2026');

        INSERT INTO training_stages(id,track_id,slug,title,created_at)
        VALUES ('etapa','trilha','etapa','Etapa','2026');

        INSERT INTO training_items(id,stage_id,kind,lesson_id,question_id,
                                   essay_prompt_id,created_at)
        VALUES ('i1','etapa','lesson','fracoes',NULL,NULL,'2026'),
               ('i2','etapa','question',NULL,'q1',NULL,'2026'),
               ('i3','etapa','essay',NULL,NULL,'tema','2026');

        INSERT OR REPLACE INTO editorial_revisions(resource,id,revision)
        VALUES ('lessons','fracoes','r1'),
               ('modules','base','r2'),
               ('questions','q1','r3');
    ";

    fn purged(name: &str) -> Connection {
        let db = database();

        db.execute_batch(GRAPH).unwrap();

        for sql in statements(name) {
            db.execute(&sql, []).unwrap();
        }

        db
    }

    fn number(db: &Connection, sql: &str) -> i64 {
        db.query_row(sql, [], |row| row.get(0)).unwrap()
    }

    fn rows(db: &Connection, table: &str) -> i64 {
        number(db, &format!("SELECT count(*) FROM {table}"))
    }

    fn text(db: &Connection, sql: &str) -> Option<String> {
        db.query_row(sql, [], |row| row.get(0)).unwrap()
    }

    #[test]
    fn every_section_empties_its_table_against_the_schema() {
        for name in names() {
            let table = section(name).unwrap();
            let db = purged(name);

            assert_eq!(number(&db, &count(table)), 0, "{name}");
            assert_eq!(rows(&db, "admin_audit_log"), 0, "{name}");
        }
    }

    #[test]
    fn purging_lessons_drops_their_links_and_keeps_the_curriculum() {
        let db = purged("lessons");

        assert_eq!(rows(&db, "training_items WHERE lesson_id IS NOT NULL"), 0);
        assert_eq!(rows(&db, "training_items"), 2);
        assert_eq!(rows(&db, "course_lessons"), 0);
        assert_eq!(rows(&db, "lesson_studies"), 0);

        for table in ["modules", "courses", "course_study_orders"] {
            assert_eq!(rows(&db, table), 1, "{table}");
        }

        assert_eq!(rows(&db, "editorial_revisions WHERE resource='lessons'"), 0);
        assert_eq!(rows(&db, "editorial_revisions WHERE resource='modules'"), 1);
    }

    #[test]
    fn purging_courses_removes_their_stages_lessons_and_orders() {
        let db = purged("courses");

        for table in ["modules", "lessons", "course_study_orders", "courses"] {
            assert_eq!(rows(&db, table), 0, "{table}");
        }

        assert_eq!(rows(&db, "areas"), 1);
        assert_eq!(rows(&db, "editorial_revisions WHERE resource='modules'"), 0);
    }

    #[test]
    fn purging_areas_clears_question_subjects_and_removes_subjects() {
        let db = purged("areas");
        let subject = "SELECT coalesce(subject_id, topic_id) FROM questions";

        assert_eq!(text(&db, subject), None);
        assert_eq!(text(&db, "SELECT area FROM training_tracks"), None);

        for table in ["subjects", "courses", "modules", "lessons"] {
            assert_eq!(rows(&db, table), 0, "{table}");
        }

        assert_eq!(rows(&db, "questions"), 1);
    }

    #[test]
    fn purging_institutions_removes_exams_and_keeps_essay_prompts() {
        let db = purged("institutions");
        let prompt = "SELECT institution_id FROM essay_prompts WHERE id='tema'";
        let model = "SELECT coalesce(institution_id, 'vazia') FROM essay_models";

        for table in [
            "exams",
            "questions",
            "question_choices",
            "question_solutions",
        ] {
            assert_eq!(rows(&db, table), 0, "{table}");
        }

        assert_eq!(text(&db, prompt), None);
        assert_eq!(text(&db, model).as_deref(), Some("vazia"));
        assert_eq!(rows(&db, "training_items"), 2);
        assert_eq!(
            rows(&db, "editorial_revisions WHERE resource='questions'"),
            0
        );
    }

    #[test]
    fn purging_essays_unlinks_models_and_drops_their_activities() {
        let db = purged("essays");

        assert_eq!(text(&db, "SELECT prompt_id FROM essay_models"), None);
        assert_eq!(
            rows(&db, "training_items WHERE essay_prompt_id IS NOT NULL"),
            0
        );
        assert_eq!(rows(&db, "essay_models"), 1);
    }

    #[test]
    fn purging_assets_clears_references_and_journals_every_object() {
        let db = purged("assets");
        let covers = "SELECT coalesce(
            (SELECT cover_asset_id FROM courses),
            (SELECT icon_asset_id FROM courses),
            (SELECT icon_asset_id FROM areas),
            (SELECT cover_asset_id FROM lessons),
            (SELECT cover_asset_id FROM essay_prompts),
            (SELECT asset_id FROM question_choices),
            (SELECT cover_asset_id FROM training_tracks)
        )";
        let journal = "SELECT group_concat(location, ' ') FROM (
            SELECT location FROM asset_uploads WHERE abandoned = 1 ORDER BY location
        )";

        assert_eq!(text(&db, covers), None);
        assert_eq!(
            text(&db, journal).as_deref(),
            Some("media/icone.png objetos/capa.png")
        );
        assert_eq!(rows(&db, "lessons"), 1);
    }
}
