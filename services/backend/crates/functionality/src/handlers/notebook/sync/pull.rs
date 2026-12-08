use axum::{
    extract::{Request, State},
    response::Response,
};
use worker::Env;

use super::cache::private;
use crate::models::notebook::RECORDS;
use crate::queries::notebook::records::Store;
use crate::services::notebook::{
    records::Locker,
    sync::{
        owner,
        pull::{current, listing, position},
    },
};
use atlas_infrastructure::data::store::Db;
use atlas_interface::{
    request::{page, query},
    response::{Result, reply},
};

#[worker::send]
pub(crate) async fn changes(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let student = owner(&db, &req, &env).await?;
    let limit = page(req.uri(), "limit", RECORDS, RECORDS)?;
    let after = position(query(req.uri(), "cursor"))?;
    let locker = Locker::open(&env, &student.id)?;

    let (rows, purged) = Store::new(&db, &student.id)
        .changes(after, limit + 1)
        .await?;
    current(after, purged)?;

    Ok(private(reply(200, listing(&locker, &rows, limit, after)?)))
}
