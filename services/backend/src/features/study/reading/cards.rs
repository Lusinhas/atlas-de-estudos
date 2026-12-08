use serde_json::Value;

use super::Navigation;
use crate::platform::store::{Filter, Store};
use crate::transport::response::Failure;

pub(crate) const STRATEGY_COURSE: &str = "estrategias-de-prova";
pub(crate) const ORDER: &str = "_coursePosition, _modulePosition, position, id";

pub(crate) fn scope(strategy: bool) -> &'static str {
    if strategy {
        "courseSlug = ?"
    } else {
        "courseSlug != ?"
    }
}

pub(super) async fn strategy_navigation(
    db: &Store,
    id: &str,
) -> Result<Navigation, Failure> {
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
) -> Result<Value, Failure> {
    db.list("atlas_lesson", &selection(p, strategy), ORDER, page)
        .await
}

pub(crate) fn selection(
    p: &crate::transport::params::Params,
    strategy: bool,
) -> Filter {
    let mut f = Filter::default();
    f.bind(scope(strategy), STRATEGY_COURSE);

    for (key, col) in [
        ("course", "courseSlug"),
        ("areas", "_area"),
        ("kinds", "kind"),
    ] {
        f.options(p, key, col);
    }

    f.full_text(p, "lessons");
    f
}
