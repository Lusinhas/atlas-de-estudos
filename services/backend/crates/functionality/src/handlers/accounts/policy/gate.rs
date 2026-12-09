use crate::services::accounts::policy::access_required;
use crate::services::accounts::policy::access_required_override;
use crate::services::accounts::session;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;
use axum::{
    extract::{Request, State},
    http::HeaderValue,
    middleware::Next,
    response::Response,
};
use worker::Env;

const OPEN: [&str; 4] = ["/api/health", "/api/sections", "/api/site", "/api/notebook"];

const OWNED: [&str; 4] = [
    "/api/student/",
    "/api/admin/",
    "/api/notebook/",
    "/api/site/icon/",
];

#[worker::send]
pub async fn gate(
    State(env): State<Env>,
    req: Request,
    next: Next,
) -> Result<Response> {
    let path = req.uri().path();

    if OPEN.contains(&path) || OWNED.iter().any(|prefix| path.starts_with(prefix)) {
        return Ok(next.run(req).await);
    }

    let db = Db::open(&env)?;
    let restricted = access_required(&db, access_required_override(&env)).await?;

    if restricted {
        session::identify(&db, &req, "full", &env).await?;
    }

    let mut response = next.run(req).await;
    let headers = response.headers_mut();

    if restricted {
        headers.insert(
            "cache-control",
            HeaderValue::from_static("private, no-store"),
        );
        headers.append("vary", HeaderValue::from_static("Cookie"));
    } else if headers.contains_key("cache-control") {
        headers.insert(
            "cache-control",
            HeaderValue::from_static("private, no-cache"),
        );
    }

    Ok(response)
}
