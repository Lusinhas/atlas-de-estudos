use super::projection::{JOINS, summary};
use crate::features::catalog::directory::question_facets;
use crate::features::catalog::support::{Filter, Query};
use crate::platform::database::{int, page, rows};
use serde_json::{Value, json};
use worker::{D1Database, Result};

fn selection(query: &Query) -> Filter {
    let mut filter = Filter::default();
    filter.add("q.kind <> 'redacao'");
    filter.list(query, "instituicoes", "i.slug");
    filter.list(query, "anos", "e.year");
    filter.list(query, "fases", "e.phase");
    filter.list(query, "dificuldades", "q.difficulty");
    filter.list(query, "tipos", "q.kind");
    filter.list(query, "areas", "subject.area");
    let mut subjects = query.list("assuntos");
    subjects.extend(query.list("assunto"));
    if !subjects.is_empty() {
        filter.equal("(coalesce(subject.slug,'') IN (SELECT value FROM json_each(?1)) OR coalesce(topic.slug,'') IN (SELECT value FROM json_each(?1)))".replace("?1", &format!("?{}",filter.args.len()+1)), &json!(subjects).to_string());
    }
    if matches!(query.get("comResolucao"), Some("true" | "1")) {
        filter.add("q.has_solution=1");
    }
    filter.match_fts(
        "q.rowid IN (SELECT rowid FROM questions_fts WHERE questions_fts MATCH ?)",
        query.search(),
    );
    filter
}

pub async fn list(
    db: &D1Database,
    query: &Query,
    number: u32,
    size: u32,
) -> Result<Value> {
    let filter = selection(query);
    let scope = filter.where_sql();
    let order = match query.get("ordem") {
        Some("antigas") => "e.year,e.id,q.number,q.id",
        Some("dificuldade") => {
            "CASE q.difficulty WHEN 'facil' THEN 1 WHEN 'medio' THEN 2 ELSE 3 END,e.year DESC,e.id,q.number,q.id"
        }
        _ => "e.year DESC,e.id,q.number,q.id",
    };
    let mut result = page(
        db,
        &format!(
            "SELECT {} AS data FROM {JOINS}{scope} ORDER BY {order} LIMIT ? OFFSET ?",
            summary()
        ),
        &format!("SELECT json(count(*)) AS data FROM {JOINS}{scope}"),
        &filter.args,
        number,
        size,
    )
    .await?;

    result["facets"] = question_facets(db).await?;
    Ok(result)
}

pub async fn hits(db: &D1Database, query: &Query, limit: u32) -> Result<Vec<Value>> {
    let filter = selection(query);
    let mut args = filter.args.clone();
    args.push(int(limit));
    rows(
        db,
        &format!(
            "SELECT {} AS data FROM {JOINS}{} ORDER BY e.year DESC,e.id,q.number,q.id LIMIT ?",
            summary(),
            filter.where_sql()
        ),
        &args,
    )
    .await
}
