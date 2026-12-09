use axum::{
    extract::{Request, State},
    middleware::Next,
    response::Response,
};
use worker::Env;

use super::{section, visibility::Visibility};
use crate::services::accounts::access;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

#[worker::send]
pub async fn guard(
    State(env): State<Env>,
    mut req: Request,
    next: Next,
) -> Result<Response> {
    let path = req.uri().path();
    let owners = section::owners(path);

    if owners.is_empty() && !section::summarizes(path) {
        return Ok(next.run(req).await);
    }

    let db = Db::open(&env)?;
    let stored = Visibility::current(&db).await?;
    let staff = stored.restricts(owners) && access::staff(&db, &req, &env).await?;
    let view = stored.resolve(owners, staff).ok_or_else(hidden)?;

    req.extensions_mut().insert(view);
    Ok(next.run(req).await)
}

fn hidden() -> Failure {
    Failure(
        404,
        "SECTION_HIDDEN",
        "Esta seção não está disponível no momento.",
    )
}
