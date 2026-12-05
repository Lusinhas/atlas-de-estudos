use super::projection::{JOINS, ORDER, summary};
use crate::features::catalog::directory::lesson_facets;
use crate::features::catalog::support::{Filter, Query};
use crate::features::catalog::support::{PUBLISHED, STRATEGIES};
use crate::platform::database::{int, page, rows};
use serde_json::Value;
use worker::{D1Database, Result};

fn selection(query: &Query, strategies: bool) -> Filter {
    let mut filter = Filter::default();
    filter.add(PUBLISHED);
    filter.add(if strategies {
        STRATEGIES.to_owned()
    } else {
        format!("NOT {STRATEGIES}")
    });
    filter.list(query, "tipos", "l.kind");
    filter.list(query, "area", "c.area");
    if let Some(course) = query.get("curso") {
        let bind = filter.args.len() + 1;
        filter.equal(
            format!(
                "(c.slug=?{bind} OR l.id IN (
            SELECT cl.lesson_id FROM course_lessons cl JOIN courses linked ON linked.id=cl.course_id
            WHERE linked.slug=?{bind}))"
            ),
            course,
        );
    }
    filter.match_fts(
        "l.rowid IN (SELECT rowid FROM lessons_fts WHERE lessons_fts MATCH ?)",
        query.search(),
    );
    filter
}

pub async fn list(
    db: &D1Database,
    query: &Query,
    strategies: bool,
    number: u32,
    size: u32,
) -> Result<Value> {
    let filter = selection(query, strategies);
    let scope = filter.where_sql();
    let mut result = page(
        db,
        &format!(
            "SELECT {} AS data FROM {JOINS}{scope} ORDER BY {ORDER} LIMIT ? OFFSET ?",
            summary()
        ),
        &format!("SELECT json(count(*)) AS data FROM {JOINS}{scope}"),
        &filter.args,
        number,
        size,
    )
    .await?;
    result["facets"] = lesson_facets(db, strategies).await?;
    Ok(result)
}

pub async fn hits(
    db: &D1Database,
    query: &Query,
    strategies: bool,
    limit: u32,
) -> Result<Vec<Value>> {
    let filter = selection(query, strategies);
    let mut args = filter.args.clone();
    args.push(int(limit));
    rows(
        db,
        &format!(
            "SELECT {} AS data FROM {JOINS}{} ORDER BY l.published_at DESC,{ORDER} LIMIT ?",
            summary(),
            filter.where_sql()
        ),
        &args,
    )
    .await
}
