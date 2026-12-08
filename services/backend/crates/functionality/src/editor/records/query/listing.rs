use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use worker::Env;

use super::read::resource;
use crate::accounts::account::authorize;
use crate::editor::content::fields::{Section, decode};
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::{page, query};
use atlas_interface::response::{Result, reply};

#[worker::send]
pub(in crate::editor) async fn list(
    State(env): State<Env>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize(&db, &req, &env).await?;

    let s = resource(&req)?;
    let current = page(req.uri(), "page", 1, 10000)?;
    let limit = page(req.uri(), "pageSize", 25, 100)?;
    let search = query(req.uri(), "search").unwrap_or_default();
    let (filter, select) = statements(s);
    let (total, items) = db
        .counted_page(
            &filter,
            &[json!(search)],
            &select,
            &[json!(limit), json!((current - 1) * limit), json!(s.name)],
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

fn statements(s: Section) -> (String, String) {
    let recent = matches!(s.name, "questions" | "lessons" | "exams" | "essays");
    let (terms, order) = if recent {
        (
            format!("coalesce(source_key,'')||' '||{}", s.search),
            "created_at DESC",
        )
    } else {
        (s.search.to_string(), s.search)
    };
    let (columns, joins) = context(s.name);
    let filter = format!(
        "FROM {} WHERE ?1='' OR id=?1 COLLATE NOCASE
         OR instr(lower({terms}),lower(?1))>0",
        s.table
    );
    let select = format!(
        "SELECT x.*,r.revision AS revision{columns}
         FROM (SELECT * {filter} ORDER BY {order},id LIMIT ?2 OFFSET ?3) x
         LEFT JOIN editorial_revisions r ON r.resource=?4 AND r.id=x.id
         {joins}
         ORDER BY x.{order},x.id"
    );

    (filter, select)
}

fn context(name: &str) -> (&'static str, &'static str) {
    match name {
        "questions" => (
            ",p._board AS institution_slug,p._year AS exam_year,
             p._subject AS subject_slug,p._topic AS topic_slug,
             CASE WHEN json_valid(x.statement) THEN substr(p.statementPreview,1,300)
             ELSE substr(x.statement_text,1,300) END AS statement_preview",
            "LEFT JOIN atlas_question p ON p.id=x.id",
        ),
        "lessons" => (
            ",m.title AS module_title,c.title AS course_title,
             c.slug AS course_slug,c.area",
            "LEFT JOIN modules m ON m.id=x.module_id
             LEFT JOIN courses c ON c.id=m.course_id",
        ),
        "exams" | "essays" => (
            ",i.slug AS institution_slug,i.card AS institution",
            "LEFT JOIN atlas_institution i ON i.id=x.institution_id",
        ),
        "areas" => (
            ",(SELECT count(*) FROM courses WHERE area=x.slug) AS course_count,
             (SELECT count(*) FROM subjects WHERE area=x.slug) AS subject_count",
            "",
        ),
        "courses" => (
            ",a.name AS area_name,
             (SELECT count(*) FROM modules WHERE course_id=x.id) AS module_count",
            "LEFT JOIN areas a ON a.slug=x.area",
        ),
        "modules" => (
            ",c.title AS course_title,c.slug AS course_slug,
             (SELECT count(*) FROM lessons WHERE module_id=x.id) AS lesson_count",
            "LEFT JOIN courses c ON c.id=x.course_id",
        ),
        _ => ("", ""),
    }
}
