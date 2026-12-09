use axum::{
    extract::{Path, Request, State},
    http::header::{CONTENT_DISPOSITION, CONTENT_TYPE},
    response::{IntoResponse, Response},
};

use crate::models::editor::archive::{Manifest, table};
use crate::queries::editor::archive::export::verify;
use crate::services::accounts::access::authorize;
use crate::services::editor::archive::package::Package;
use crate::services::editor::media::bundle;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Failure, Result};
use atlas_interface::{models::page, services::query};
use worker::Env;

#[worker::send]
pub(crate) async fn download(
    State(env): State<Env>,
    Path(name): Path<String>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize(&db, &req, &env).await?;

    let section = if name == "part" {
        query(req.uri(), "section").ok_or_else(Failure::input)?
    } else {
        name
    };
    let t = table(&section)?;

    if !t.independent() {
        return Err(Failure::input());
    }

    let number = page(req.uri(), "number", 1, 1_000_000)?;
    let revision = query(req.uri(), "revision").ok_or_else(Failure::input)?;
    verify(&db, &revision).await?;

    let start = query(req.uri(), "offset")
        .or_else(|| query(req.uri(), "start"))
        .and_then(|s| s.parse::<u32>().ok())
        .ok_or_else(Failure::input)?;
    let count = page(req.uri(), "count", 64, 64)?;
    let bundle = bundle(&env, &db, t, count, start).await?;
    let package = Package {
        manifest: Manifest::new(t, &revision, number),
        rows: bundle.rows,
        media: bundle.media,
    };
    verify(&db, &revision).await?;

    let headers = [
        (CONTENT_TYPE, "application/gzip".to_string()),
        (
            CONTENT_DISPOSITION,
            format!("attachment; filename=\"atlas-{number:05}-{section}.tar.gz\""),
        ),
    ];

    Ok((headers, package.encode()?).into_response())
}
