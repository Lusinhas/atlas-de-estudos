use axum::{
    extract::{Path, State},
    http::{HeaderMap, Method},
    response::Response,
};
use worker::Env;

use crate::{
    queries::library::assets,
    services::library::delivery::{conditional, whole},
};
use atlas_infrastructure::queries::Store;
use atlas_interface::models::Failure;

const CONDITIONS: [&str; 5] = [
    "if-match",
    "if-none-match",
    "if-modified-since",
    "if-unmodified-since",
    "range",
];

#[worker::send]
pub(crate) async fn read(
    State(env): State<Env>,
    Path(key): Path<String>,
    headers: HeaderMap,
    method: Method,
) -> Result<Response, Failure> {
    let db = Store::open(&env)?;
    let row = assets::location(&db, &key).await?;
    let bucket = env.bucket("MEDIA")?;
    let plain = !CONDITIONS.iter().any(|name| headers.contains_key(*name));

    if method == Method::GET && plain {
        return whole(&bucket, &row).await;
    }

    conditional(&bucket, &row, &headers, method).await
}
