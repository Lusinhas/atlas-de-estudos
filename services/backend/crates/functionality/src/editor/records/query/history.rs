use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use worker::Env;

use crate::accounts::account::authorize_admin;
use atlas_infrastructure::data::store::Db;
use atlas_interface::request::{page, query};
use atlas_interface::response::{Result, reply};

#[worker::send]
pub(in crate::editor) async fn list(
    State(env): State<Env>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize_admin(&db, &req, &env).await?;

    let current = page(req.uri(), "page", 1, 10000)?;
    let size = page(req.uri(), "pageSize", 25, 100)?;
    let term = json!(query(req.uri(), "search").unwrap_or_default());
    let resource = "CASE WHEN resource_type <> 'session' THEN resource_id END";
    let source = format!(
        "FROM admin_audit_log
        WHERE instr(lower(action||' '||resource_type||' '||coalesce({resource},'')),
                    lower(?1)) > 0"
    );
    let select = format!(
        "SELECT id,action,resource_type AS resourceType,
                {resource} AS resourceId,created_at AS createdAt
         {source}
         ORDER BY created_at DESC,id DESC
         LIMIT ?2 OFFSET ?3"
    );
    let (total, rows) = db
        .counted_page(
            &source,
            &[term],
            &select,
            &[json!(size), json!((current - 1) * size)],
        )
        .await?;

    Ok(reply(
        200,
        json!({
            "items": rows,
            "page": current,
            "pageSize": size,
            "pageCount": total.div_ceil(size as u64),
            "total": total
        }),
    ))
}
