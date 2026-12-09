use serde_json::{Value, json};

use crate::queries::catalog::study::cards::{STRATEGY_COURSE, scope};
use atlas_infrastructure::data::store::Store;
use atlas_interface::response::Failure;

const AREAS: &str = r#"
    SELECT
        l._area AS area,
        l._area AS value,
        l._area AS slug,
        coalesce(a.name, l._area) AS name,
        a.icon AS "@icon",
        count(*) AS count
    FROM atlas_lesson l
    LEFT JOIN atlas_area a ON a.slug = l._area
    WHERE {scope}
    GROUP BY l._area
    ORDER BY a.position IS NULL, a.position, name, l._area
"#;

const KINDS: &str = "
    SELECT kind, kind AS value, count(*) AS count
    FROM atlas_lesson
    WHERE {scope}
    GROUP BY kind
    ORDER BY kind
";

pub(crate) const COURSES: &str = r#"
    SELECT
        c.id, c.slug, c.title, c.description, c.position, c.area,
        c.icon AS "@icon",
        c.category AS "@category",
        count(*) AS count,
        coalesce(sum(l.readingMinutes), 0) AS readingMinutes,
        coalesce(t.stageCount, 0) AS stageCount
    FROM atlas_course c
    JOIN atlas_lesson l ON l.courseSlug = c.slug
    LEFT JOIN atlas_track t ON t.slug = c.slug
    WHERE {scope}
    GROUP BY c.id
    ORDER BY c.position, c.title
"#;

pub(crate) async fn lessons(db: &Store, strategy: bool) -> Result<Value, Failure> {
    let scope = scope(strategy);
    let [areas, kinds, courses] =
        [AREAS, KINDS, COURSES].map(|query| query.replace("{scope}", scope));
    let bindings = [STRATEGY_COURSE];

    let [areas, kinds, courses] = db
        .batch([
            (&areas, &bindings),
            (&kinds, &bindings),
            (&courses, &bindings),
        ])
        .await?;

    Ok(json!({
        "areas": areas,
        "kinds": kinds,
        "courses": courses
    }))
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::{Value, json};

    use super::COURSES;
    use crate::{
        queries::{
            catalog::study::cards::{STRATEGY_COURSE, scope},
            fixture::{database, rows},
        },
        services::catalog::study::courses::minutes,
    };

    const CATALOG: &str = "
        INSERT INTO courses (id, slug, title, area, position, created_at) VALUES
            ('algebra', 'algebra', 'Álgebra', 'matematica', 1, '2026'),
            ('leitura', 'leitura', 'Leitura', 'linguagens', 2, '2026'),
            ('provas', 'estrategias-de-prova', 'Estratégias', '', 3, '2026');

        INSERT INTO modules (id, course_id, slug, title, position, created_at) VALUES
            ('base', 'algebra', 'base', 'Base', 1, '2026'),
            ('extra', 'algebra', 'extra', 'Extra', 2, '2026'),
            ('texto', 'leitura', 'texto', 'Texto', 1, '2026'),
            ('metodo', 'provas', 'metodo', 'Método', 1, '2026');

        INSERT INTO lessons (
            id, module_id, slug, title, content, reading_minutes, published_at,
            created_at
        ) VALUES
            ('a', 'base', 'a', 'A', '[]', 5, '2026', '2026'),
            ('b', 'extra', 'b', 'B', '[]', 7, '2026', '2026'),
            ('rascunho', 'extra', 'rascunho', 'Rascunho', '[]', 30, NULL, '2026'),
            ('texto', 'texto', 'texto', 'Texto', '[]', 0, '2026', '2026'),
            ('mapa', 'metodo', 'mapa', 'Mapa', '[]', 12, '2026', '2026');
    ";

    fn courses(strategy: bool) -> Vec<String> {
        let db = database();

        db.execute_batch(CATALOG).unwrap();
        let sql = COURSES.replace("{scope}", scope(strategy));

        rows(&db, &sql, [STRATEGY_COURSE])
            .iter()
            .map(summary)
            .collect()
    }

    fn summary(course: &Value) -> String {
        let slug = course["slug"].as_str().unwrap();

        format!("{slug}:{}:{}", course["count"], course["readingMinutes"])
    }

    #[test]
    fn library_courses_sum_the_minutes_of_their_published_lessons() {
        assert_eq!(courses(false), ["algebra:2:12", "leitura:1:0"]);
    }

    #[test]
    fn the_strategy_library_sums_only_the_strategy_course() {
        assert_eq!(courses(true), [format!("{STRATEGY_COURSE}:1:12")]);
    }

    #[test]
    fn the_course_detail_sums_every_listed_lesson() {
        let lessons = [
            json!({"id": "a", "readingMinutes": 5}),
            json!({"id": "b", "readingMinutes": 0}),
            json!({"id": "c", "readingMinutes": 8}),
        ];

        assert_eq!(minutes(&lessons), 13);
        assert_eq!(minutes(&[]), 0);
    }
}
