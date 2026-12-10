use serde_json::{Value, json};

use super::plan::Plan;
use super::survey::{Step, Survey};
use super::volume::Placement;
use crate::models::editor::archive::{Table, table};
use crate::queries::editor::lookup::pairs;
use crate::services::editor::intake::normalize;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

impl Placement {
    pub async fn arrange(
        &mut self,
        db: &Db,
        rows: &mut [Value],
        now: &str,
    ) -> Result<Vec<(Table, Value)>> {
        let lessons = table("lessons")?;
        let normalized = rows
            .iter()
            .map(|row| normalize(lessons, row, now))
            .collect::<Result<Vec<_>>>()?;
        let mut survey = Survey::new(self, lessons, &normalized);

        for step in Step::ALL {
            let found = pairs(db, step.sql(), survey.ask(step)).await?;

            survey.learn(step, found);
        }

        let plan = survey.plan();

        self.settle(plan, rows, &normalized)
    }

    pub(super) fn settle(
        &mut self,
        plan: Plan,
        rows: &mut [Value],
        normalized: &[Value],
    ) -> Result<Vec<(Table, Value)>> {
        for (source, row) in rows.iter_mut().zip(normalized) {
            let Some(module) = row["id"].as_str().and_then(|id| plan.homes.get(id))
            else {
                continue;
            };

            source["moduleId"] = json!(module);
            source["publishedAt"] = Value::Null;
            self.drafts += 1;
        }

        self.record(&plan);

        let (courses, modules) = (table("courses")?, table("modules")?);
        let created = plan.courses.into_iter().map(|row| (courses, row));
        let stages = plan.modules.into_iter().map(|row| (modules, row));

        Ok(created.chain(stages).collect())
    }
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use rusqlite::Connection;
    use serde_json::{Value, json};
    use std::collections::BTreeMap;

    use super::super::survey::{Step, Survey};
    use super::super::volume::Placement;
    use crate::models::editor::archive::{Table, table};
    use crate::queries::editor::archive::restore::commands;
    use crate::queries::editor::archive::restore::tests::run;
    use crate::queries::fixture;
    use crate::services::editor::intake::normalize;

    const DATE: &str = "2026-12-10T00:00:00.000Z";

    const PUBLISHED: &str = "2026-12-09T20:32:57Z";

    const PROVISIONAL: &str = "SELECT group_concat(DISTINCT area) FROM courses
        WHERE slug IN ('historia', 'aulas-importadas')";

    const STAGES: &str = "SELECT CAST(count(*) AS TEXT) FROM modules";

    const STATES: &str =
        "SELECT slug || ':' || title FROM modules WHERE id = 'estados'";

    const SITE: &str = r#"
        INSERT INTO areas(id,slug,name,position,created_at)
        VALUES ('exatas','exatas','Ciências Exatas',1,'2026');

        INSERT INTO courses(id,slug,title,area,created_at)
        VALUES ('quimica','quimica','Química','exatas','2026');

        INSERT INTO modules(id,course_id,slug,title,created_at)
        VALUES ('materia','quimica','materia','Matéria','2026');

        INSERT INTO lessons(id,module_id,slug,title,content,published_at,created_at)
        VALUES ('eletrons','materia','quimica--eletrons','Elétrons','[]','2026','2026');

        INSERT INTO course_study_orders(course_slug,lessons)
        VALUES ('quimica','["quimica--eletrons","quimica--atomos","quimica--fases"]');

        INSERT INTO course_study_orders(course_slug,lessons)
        VALUES ('historia','["historia--roma"]');

        INSERT INTO course_study_orders(course_slug,lessons)
        VALUES ('rascunho','ordem sem formato');
    "#;

    #[test]
    fn lessons_without_a_stage_enter_their_discipline_as_drafts() {
        let db = site();
        let mut placement = Placement::default();
        let mut rows = [
            lesson("atomos", "quimica--atomos"),
            lesson("roma", "historia--roma"),
            lesson("avulsa", "avulsa"),
            lesson("eletrons", "quimica--eletrons"),
        ];
        let records = import(&db, &mut placement, &mut rows);
        let receipt = placement.receipt();

        assert_eq!(
            names(&records),
            [
                "courses:historia",
                "courses:aulas-importadas",
                "modules:aulas-importadas",
                "modules:aulas-importadas",
                "modules:aulas-importadas",
            ]
        );
        assert_eq!(
            placed(&db, "m.slug"),
            [
                "atomos:aulas-importadas:quimica:rascunho",
                "avulsa:aulas-importadas:aulas-importadas:rascunho",
                "eletrons:materia:quimica:2026",
                "roma:aulas-importadas:historia:rascunho",
            ]
        );
        assert_eq!(receipt["draftLessons"], 3);
        assert_eq!(receipt["createdModules"].as_array().unwrap().len(), 3);
        assert_eq!(receipt["createdCourses"][0]["title"], "historia");
        assert_eq!(receipt["createdCourses"][1]["title"], "Aulas importadas");
        assert_eq!(value(&db, PROVISIONAL), "importadas");
    }

    #[test]
    fn later_volumes_reuse_the_stages_the_import_created() {
        let db = site();
        let mut first = [
            lesson("atomos", "quimica--atomos"),
            lesson("avulsa", "avulsa"),
        ];

        import(&db, &mut Placement::default(), &mut first);

        let mut later = Placement::default();
        let mut rows = [lesson("fases", "quimica--fases"), lesson("solta", "solta")];

        assert!(import(&db, &mut later, &mut rows).is_empty());
        assert_eq!(later.receipt()["draftLessons"], 2);
        assert_eq!(
            placed(&db, "m.slug")[3..],
            [
                "fases:aulas-importadas:quimica:rascunho",
                "solta:aulas-importadas:aulas-importadas:rascunho",
            ]
        );
        assert_eq!(value(&db, STAGES), "3");
    }

    #[test]
    fn stages_missing_from_the_site_get_a_stand_in_with_the_same_id() {
        let db = site();
        let mut placement = Placement::default();
        let mut rows = [
            staged("fases", "quimica--fases", "estados"),
            staged("guerras", "guerras", "conflitos"),
            staged("ions", "quimica--ions", "materia"),
        ];
        let records = import(&db, &mut placement, &mut rows);

        assert_eq!(
            names(&records),
            [
                "courses:aulas-importadas",
                "modules:conflitos",
                "modules:estados"
            ]
        );
        let stand_in = &records[2].1;
        let code = stand_in["slug"]
            .as_str()
            .unwrap()
            .strip_prefix("etapa-")
            .unwrap();

        assert_eq!(stand_in["title"], format!("Etapa importada {code}"));
        assert_eq!(
            placed(&db, "m.id"),
            [
                "eletrons:materia:quimica:2026",
                format!("fases:estados:quimica:{PUBLISHED}").as_str(),
                format!("guerras:conflitos:aulas-importadas:{PUBLISHED}").as_str(),
                format!("ions:materia:quimica:{PUBLISHED}").as_str(),
            ]
        );
        assert_eq!(placement.receipt()["draftLessons"], 0);

        let real = json!({
            "id": "estados",
            "courseId": "quimica",
            "slug": "estados",
            "title": "Estados"
        });

        restore(&db, &mut placement, table("modules").unwrap(), &real);
        assert_eq!(value(&db, STATES), "estados:Estados");
    }

    #[test]
    fn records_from_the_same_package_come_before_the_site() {
        let db = site();
        let mut placement = Placement::default();

        for (name, source) in [
            (
                "courses",
                json!({
                    "id": "fisica",
                    "slug": "fisica",
                    "title": "Física",
                    "area": "exatas"
                }),
            ),
            (
                "course_study_orders",
                json!({
                    "courseSlug": "fisica",
                    "lessons": ["fisica--som"]
                }),
            ),
            (
                "modules",
                json!({
                    "id": "ondas",
                    "courseId": "fisica",
                    "slug": "ondas",
                    "title": "Ondas"
                }),
            ),
        ] {
            restore(&db, &mut placement, table(name).unwrap(), &source);
        }

        let mut rows = [
            staged("luz", "fisica--luz", "ondas"),
            lesson("som", "fisica--som"),
        ];
        let records = import(&db, &mut placement, &mut rows);

        assert_eq!(names(&records), ["modules:aulas-importadas"]);
        assert_eq!(records[0].1["courseId"], "fisica");
        assert_eq!(
            placed(&db, "m.slug")[1..],
            [
                format!("luz:ondas:fisica:{PUBLISHED}").as_str(),
                "som:aulas-importadas:fisica:rascunho",
            ]
        );
    }

    #[test]
    fn rows_missing_more_than_the_stage_are_left_to_the_census() {
        let db = site();
        let mut placement = Placement::default();
        let mut rows = [json!({"id": "vazia", "slug": "vazia", "title": "Vazia"})];

        assert!(arrange(&db, &mut placement, &mut rows).is_empty());
        assert!(rows[0].get("moduleId").is_none());
        assert_eq!(placement.receipt()["draftLessons"], 0);
    }

    fn site() -> Connection {
        let db = fixture::database();

        db.execute_batch(SITE).unwrap();
        db
    }

    fn lesson(id: &str, slug: &str) -> Value {
        json!({
            "id": id,
            "slug": slug,
            "title": "Aula importada",
            "content": [{"type": "text"}]
        })
    }

    fn staged(id: &str, slug: &str, module: &str) -> Value {
        let mut row = lesson(id, slug);

        row["moduleId"] = json!(module);
        row["publishedAt"] = json!(PUBLISHED);
        row
    }

    fn import(
        db: &Connection,
        placement: &mut Placement,
        rows: &mut [Value],
    ) -> Vec<(Table, Value)> {
        let records = arrange(db, placement, rows);
        let lessons = table("lessons").unwrap();

        for (t, source) in &records {
            restore(db, placement, *t, source);
        }

        for source in rows.iter() {
            restore(db, placement, lessons, source);
        }

        records
    }

    fn arrange(
        db: &Connection,
        placement: &mut Placement,
        rows: &mut [Value],
    ) -> Vec<(Table, Value)> {
        let lessons = table("lessons").unwrap();
        let normalized = rows
            .iter()
            .map(|row| normalize(lessons, row, DATE).unwrap())
            .collect::<Vec<_>>();
        let mut survey = Survey::new(placement, lessons, &normalized);

        for step in Step::ALL {
            let found = pairs(db, step.sql(), &survey.ask(step));

            survey.learn(step, found);
        }

        let plan = survey.plan();

        placement.settle(plan, rows, &normalized).unwrap()
    }

    fn restore(db: &Connection, placement: &mut Placement, t: Table, source: &Value) {
        let row = normalize(t, source, DATE).unwrap();

        placement.observe(t, &row);
        run(db, &commands(t, &row, None));
    }

    fn pairs(db: &Connection, sql: &str, list: &Value) -> BTreeMap<String, Value> {
        let mut statement = db.prepare(sql).unwrap();

        statement
            .query_map([list.to_string()], |row| {
                Ok((row.get::<_, String>(0)?, json!(row.get::<_, String>(1)?)))
            })
            .unwrap()
            .map(Result::unwrap)
            .collect()
    }

    fn names(records: &[(Table, Value)]) -> Vec<String> {
        records
            .iter()
            .map(|(t, row)| {
                let name = if t.name == "modules" && row["slug"] != "aulas-importadas" {
                    &row["id"]
                } else {
                    &row["slug"]
                };

                format!("{}:{}", t.name, name.as_str().unwrap())
            })
            .collect()
    }

    fn placed(db: &Connection, module: &str) -> Vec<String> {
        let sql = format!(
            "SELECT l.id || ':' || {module} || ':' || c.slug || ':'
                || coalesce(l.published_at, 'rascunho')
            FROM lessons l
            JOIN modules m ON m.id = l.module_id
            JOIN courses c ON c.id = m.course_id
            ORDER BY l.id"
        );
        let mut statement = db.prepare(&sql).unwrap();

        statement
            .query_map([], |row| row.get::<_, String>(0))
            .unwrap()
            .map(Result::unwrap)
            .collect()
    }

    fn value(db: &Connection, sql: &str) -> String {
        db.query_row(sql, [], |row| row.get::<_, String>(0))
            .unwrap()
    }
}
