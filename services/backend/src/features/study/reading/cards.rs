use serde_json::Value;

use super::Navigation;
use crate::platform::store::Store;
use crate::transport::Error;

pub(super) const STRATEGY_COURSE: &str = "estrategias-de-prova";
const ORDER: &str = "_coursePosition, _modulePosition, position, id";

fn scope(strategy: bool) -> &'static str {
    if strategy {
        "courseSlug = ?"
    } else {
        "courseSlug != ?"
    }
}

pub(super) async fn strategy_navigation(
    db: &Store,
    id: &str,
) -> Result<Navigation, Error> {
    let query = format!(
        "
            WITH sequence AS (
                SELECT
                    id current,
                    lag(id) OVER path previous,
                    lead(id) OVER path next
                FROM atlas_lesson
                WHERE courseSlug = ?1
                WINDOW path AS (ORDER BY {ORDER})
            )
            SELECT l.*
            FROM sequence s
            JOIN atlas_lesson l ON l.id IN (s.previous, s.current, s.next)
            WHERE s.current = ?2
            ORDER BY {ORDER}
        "
    );
    let rows = db.rows(&query, &[STRATEGY_COURSE, id]).await?;

    Ok(
        Navigation::find(id, rows.iter().map(|lesson| (lesson, None)))
            .unwrap_or_default(),
    )
}

pub async fn list(
    db: &Store,
    p: &crate::transport::params::Params,
    page: (u32, u32),
    strategy: bool,
) -> Result<Value, Error> {
    let mut f = crate::platform::store::Filter::default();
    f.bind(scope(strategy), STRATEGY_COURSE);

    for (key, col) in [
        ("course", "courseSlug"),
        ("areas", "_area"),
        ("kinds", "kind"),
    ] {
        f.options(p, key, col);
    }

    f.full_text(p, "lessons");
    db.list("atlas_lesson", &f, ORDER, page).await
}

pub async fn facets(db: &Store, strategy: bool) -> Result<Value, Error> {
    let scope = scope(strategy);
    let areas = db
        .rows(
            &format!(
                "
                    SELECT _area area, _area value, count(*) count
                    FROM atlas_lesson
                    WHERE {scope}
                    GROUP BY _area
                    ORDER BY _area
                "
            ),
            &[STRATEGY_COURSE],
        )
        .await?;
    let kinds = db
        .rows(
            &format!(
                "
                    SELECT kind, kind value, count(*) count
                    FROM atlas_lesson
                    WHERE {scope}
                    GROUP BY kind
                    ORDER BY kind
                "
            ),
            &[STRATEGY_COURSE],
        )
        .await?;
    let courses = db
        .rows(
            &format!(
                "
                    SELECT
                        c.id, c.slug, c.title, c.description, c.position, c.area,
                        count(*) count,
                        coalesce(t.stageCount, 0) stageCount
                    FROM courses c
                    JOIN atlas_lesson l ON l.courseSlug = c.slug
                    LEFT JOIN atlas_track t ON t.slug = c.slug
                    WHERE {scope}
                    GROUP BY c.id
                    ORDER BY c.position, c.title
                "
            ),
            &[STRATEGY_COURSE],
        )
        .await?;

    Ok(serde_json::json!({
        "areas": areas,
        "kinds": kinds,
        "courses": courses
    }))
}
