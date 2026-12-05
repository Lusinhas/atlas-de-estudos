use serde_json::{Value, json};
use worker::{D1Database, Result};

use crate::features::catalog::{
    questions::{exam_summary, in_exam},
    support::{Filter, Query, projection::EXAM_PHASE},
};
use crate::platform::database::{one, page, rows, text};

const JOINS: &str = "exams e JOIN institutions i ON i.id=e.institution_id";

pub async fn list(
    db: &D1Database,
    query: &Query,
    number: u32,
    size: u32,
) -> Result<Value> {
    let mut filter = Filter::default();
    filter.list(query, "institutions", "i.slug");
    filter.list(query, "years", "e.year");
    filter.list(query, "kinds", "e.kind");
    filter.list(query, "phases", EXAM_PHASE);
    if !query.search().is_empty() {
        filter.equal(
            "instr(lower(e.title||' '||i.name||' '||i.short_name||' '||e.year),lower(?))>0",
            query.search(),
        );
    }
    let scope = filter.where_sql();
    page(db,&format!(
        "SELECT {} AS data FROM {JOINS}{scope} ORDER BY e.year DESC,i.slug,e.phase,e.booklet,e.id LIMIT ? OFFSET ?",
        exam_summary()
    ),&format!("SELECT json(count(*)) AS data FROM {JOINS}{scope}"),&filter.args,number,size).await
}

pub async fn recent(db: &D1Database) -> Result<Vec<Value>> {
    rows(db,&format!(
        "SELECT {} AS data FROM {JOINS} ORDER BY e.year DESC,i.slug,e.phase,e.booklet,e.id LIMIT 6",exam_summary()
    ),&[]).await
}

pub async fn detail(
    db: &D1Database,
    id: &str,
    number: u32,
    size: u32,
) -> Result<Option<Value>> {
    let sql = format!(
        "SELECT json_set({},'$.metadata',json(e.metadata)) AS data FROM {JOINS} WHERE e.id=?",
        exam_summary()
    );
    let Some(mut exam) = one(db, &sql, &[text(id)]).await? else {
        return Ok(None);
    };
    let questions = in_exam(db, id, number, size).await?;
    exam["questionCount"] = questions["total"].clone();

    Ok(Some(json!({"exam": exam, "questions": questions})))
}
