use axum::http::HeaderMap;

use crate::services::accounts::limits::Limiter;
use atlas_infrastructure::data::store::Db;
use atlas_interface::{request::header, response::Result};

pub(crate) async fn limit<'a>(
    db: &'a Db,
    headers: &HeaderMap,
    scope: &str,
    email: &str,
) -> Result<Limiter<'a>> {
    let ip = network_actor(headers, scope);

    Limiter::credentials(db, &ip, &format!("student:{scope}:{email}")).await
}

pub(crate) async fn network_limit<'a>(
    db: &'a Db,
    headers: &HeaderMap,
    scope: &str,
) -> Result<Limiter<'a>> {
    Limiter::network(db, &network_actor(headers, scope)).await
}

fn network_actor(headers: &HeaderMap, scope: &str) -> String {
    format!("student:{scope}:{}", header(headers, "cf-connecting-ip"))
}
