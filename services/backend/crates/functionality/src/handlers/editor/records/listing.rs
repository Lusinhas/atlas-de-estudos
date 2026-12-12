use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use worker::Env;

use super::read::resource;
use crate::queries::editor::records::listing::statements;
use crate::services::accounts::access::authorize;
use crate::services::editor::fields::decode;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Result, reply};
use atlas_interface::{models::page, services::query};

#[worker::send]
pub(crate) async fn list(State(env): State<Env>, req: Request) -> Result<Response> {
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
