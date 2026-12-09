use axum::{
    extract::{Request, State},
    http::{HeaderValue, header::CACHE_CONTROL},
    middleware::Next,
    response::Response,
};
use worker::Env;

use crate::{
    models::library::{Visibility, owners, summarizes},
    queries::library::sections::change as stage,
    services::accounts::access::{authorize_admin, staff},
    services::library::sections::changes,
};
use atlas_infrastructure::queries::Db;
use atlas_interface::{
    models::{Failure, Result, reply},
    services::json_body,
};

#[worker::send]
pub async fn guard(
    State(env): State<Env>,
    mut req: Request,
    next: Next,
) -> Result<Response> {
    let path = req.uri().path();
    let owners = owners(path);

    if owners.is_empty() && !summarizes(path) {
        return Ok(next.run(req).await);
    }

    let db = Db::open(&env)?;
    let stored = Visibility::current(&db).await?;
    let staff = stored.restricts(owners) && staff(&db, &req, &env).await?;
    let view = stored.resolve(owners, staff).ok_or_else(hidden)?;

    req.extensions_mut().insert(view);
    Ok(next.run(req).await)
}

#[worker::send]
pub(crate) async fn public(State(env): State<Env>) -> Result<Response> {
    let view = Visibility::current(&Db::open(&env)?).await?;
    let mut response = reply(200, view.public());

    response
        .headers_mut()
        .insert(CACHE_CONTROL, HeaderValue::from_static("public, max-age=5"));
    Ok(response)
}

#[worker::send]
pub(crate) async fn read(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize_admin(&db, &req, &env).await?;

    Ok(reply(200, Visibility::load(&db).await?.listing()))
}

#[worker::send]
pub(crate) async fn change(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize_admin(&db, &req, &env).await?;
    let wanted = changes(&json_body(req, 4096).await?)?;
    let current = Visibility::load(&db).await?;
    let mut writes = Vec::new();

    for (section, visible) in wanted {
        if current.shows(section) == visible {
            continue;
        }

        let [pending, update] = stage(&db, section, visible)?;
        let action = if visible { "show" } else { "hide" };
        let audit = admin.audit(&db, action, "site_sections", section.key())?;

        writes.extend([pending, audit, update]);
    }

    if !writes.is_empty() {
        db.commit(writes).await?;
        Visibility::forget();
    }

    Ok(reply(200, Visibility::load(&db).await?.listing()))
}

fn hidden() -> Failure {
    Failure(
        404,
        "SECTION_HIDDEN",
        "Esta seção não está disponível no momento.",
    )
}
