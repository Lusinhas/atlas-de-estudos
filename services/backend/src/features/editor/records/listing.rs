use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use worker::Env;

use super::read::resource;
use crate::features::account::authorize;
use crate::features::editor::fields::decode;
use crate::platform::store::Db;
use crate::transport::request::{page, query};
use crate::transport::response::{Result, reply};

#[worker::send]
pub(super) async fn list(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize(&db, &req, &env).await?;

    let s = resource(&req)?;
    let current = page(req.uri(), "page", 1, 10000)?;
    let limit = page(req.uri(), "pageSize", 25, 100)?;
    let search = query(req.uri(), "search").unwrap_or_default();
    let (columns, joins) = match s.name {
        "questions" => (
            ",p._board AS institution_slug,p._year AS exam_year,p._subject AS subject_slug,
             p._topic AS topic_slug,CASE WHEN json_valid(x.statement) THEN
             substr(p.statementPreview,1,300) ELSE substr(x.statement_text,1,300)
             END AS statement_preview",
            "LEFT JOIN atlas_question p ON p.id=x.id",
        ),
        "lessons" => (
            ",m.title AS module_title,c.title AS course_title,c.slug AS course_slug,c.area",
            "LEFT JOIN modules m ON m.id=x.module_id LEFT JOIN courses c ON c.id=m.course_id",
        ),
        "exams" | "essays" => (
            ",i.slug AS institution_slug,i.card AS institution",
            "LEFT JOIN atlas_institution i ON i.id=x.institution_id",
        ),
        _ => ("", ""),
    };
    let mut terms = s.search.to_string();
    let mut order = s.search;
    if !joins.is_empty() {
        terms = format!("coalesce(source_key,'')||' '||{terms}");
        order = "created_at DESC";
    }

    let filter = format!(
        "FROM {} WHERE ?1='' OR id=?1 COLLATE NOCASE OR instr(lower({terms}),lower(?1))>0",
        s.table
    );
    let term = json!(search);
    let total = db
        .one(
            &format!("SELECT count(*) AS n {filter}"),
            std::slice::from_ref(&term),
        )
        .await?
        .unwrap()["n"]
        .as_u64()
        .unwrap_or_default();
    let items = db
        .rows(
            &format!(
                "SELECT x.*,r.revision AS revision{columns}
                 FROM (SELECT * {filter} ORDER BY {order},id LIMIT ?2 OFFSET ?3) x
                 LEFT JOIN editorial_revisions r ON r.resource=?4 AND r.id=x.id
                 {joins} ORDER BY x.{order},x.id"
            ),
            &[
                term,
                json!(limit),
                json!((current - 1) * limit),
                json!(s.name),
            ],
        )
        .await?;

    Ok(reply(
        200,
        json!({
            "items": items.iter().map(decode).collect::<Vec<_>>(),
            "total": total,
            "page": current,
            "pageSize": limit,
            "pageCount": total.div_ceil(limit as u64)
        }),
    ))
}
