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
