use std::sync::Arc;

use axum::{
    Extension,
    extract::{Request, State},
    response::Response,
};
use serde_json::json;
use worker::{Context, Env};

use super::{owner, private};
use crate::accounts::account::access::origin;
use crate::notebook::live;
use crate::notebook::records::{Store, now};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Result, reply};

#[worker::send]
pub(super) async fn handle(
    State(env): State<Env>,
    context: Option<Extension<Arc<Context>>>,
    req: Request,
) -> Result<Response> {
    origin::require(&req, &env)?;
    let db = Db::open(&env)?;
    let student = owner(&db, &req, &env).await?;
    let client = live::client(req.uri())?;

    let cursor = Store::new(&db, &student.id).erase(now()).await?;

    if let Some(cursor) = cursor {
        live::announce(&env, context, &student.id, cursor, client).await;
    }

    Ok(private(reply(200, json!({ "ok": true }))))
}
