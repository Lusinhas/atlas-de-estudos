use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use worker::Env;

use crate::queries::accounts::management::read::{page as listing, student};
use crate::services::accounts::access::authorize_admin;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Result, reply};
use atlas_interface::{models::page, services::query};

#[worker::send]
pub(crate) async fn list(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize_admin(&db, &req, &env).await?;
    let page_no = page(req.uri(), "page", 1, 10_000)?;
    let size = page(req.uri(), "pageSize", 25, 100)?;
    let search = query(req.uri(), "search").unwrap_or_default();
    let (total, items) = listing(&db, &search, size, page_no).await?;

    Ok(reply(
        200,
        json!({
            "items": items.into_iter().map(student).collect::<Vec<_>>(),
            "total": total,
            "page": page_no,
            "pageSize": size
        }),
    ))
}
