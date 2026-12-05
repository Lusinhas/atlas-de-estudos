use axum::extract::{Path, Request, State};
use axum::http::header::{CONTENT_DISPOSITION, CONTENT_TYPE};
use axum::response::{IntoResponse, Response};
use serde_json::json;

use super::plan::verify;
use crate::features::account::authorize;
use crate::features::archive::format::{Manifest, Package, table};
use crate::platform::http::request::{page, query};
use crate::platform::http::response::{Failure, Result};
use crate::platform::store::Db;

#[worker::send]
pub async fn download(
    State(env): State<worker::Env>,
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

    let name = t.name;
    let number = page(req.uri(), "number", 1, 1_000_000)?;
    let revision = query(req.uri(), "revision").ok_or_else(Failure::input)?;
    verify(&db, &revision).await?;

    let start = query(req.uri(), "offset")
        .or_else(|| query(req.uri(), "start"))
        .and_then(|s| s.parse::<u32>().ok())
        .ok_or_else(Failure::input)?;
    let count = page(req.uri(), "count", 64, 64)?;
    let extra = if name == "assets" {
        "coalesce(object_key,key)"
    } else {
        "NULL"
    };
    let args = [json!(count), json!(start)];
    let sizes = format!(
        "SELECT sum(n) AS n FROM (SELECT length(cast({} AS blob))+{}
        AS n FROM {} ORDER BY {} LIMIT ? OFFSET ?)",
        t.projection(),
        if name == "assets" { "bytes" } else { "0" },
        t.name,
        t.order()
    );

    if db.one(&sizes, &args).await?.unwrap()["n"]
        .as_u64()
        .unwrap_or(0)
        > 24 * 1024 * 1024
    {
        return Err(Failure::large());
    }

    let sql = format!(
        "SELECT {} AS data,{extra} AS physical FROM {} ORDER BY {}
        LIMIT ? OFFSET ?",
        t.projection(),
        t.name,
        t.order()
    );
    let rows = db.rows(&sql, &args).await?;

    if rows.len() != count {
        return Err(Failure::input());
    }

    let mut media = std::collections::BTreeMap::new();
    let mut contents = vec![];

    for r in &rows {
        let text = r["data"].as_str().ok_or_else(Failure::conflict)?;

        contents.push(text);

        if let Some(key) = r["physical"].as_str() {
            let row: serde_json::Value =
                serde_json::from_str(text).map_err(|_| Failure::input())?;
            let obj = env
                .bucket("MEDIA")?
                .get(key)
                .execute()
                .await?
                .ok_or_else(Failure::missing)?;

            if Some(obj.size() as u64) != row["bytes"].as_u64() {
                return Err(Failure::conflict());
            }

            let bytes = obj.body().ok_or_else(Failure::missing)?.bytes().await?;

            media.insert(row["path"].as_str().unwrap().into(), bytes);
        }
    }

    let package = Package {
        manifest: Manifest::new(t, &revision, number),
        rows: format!("[{}]", contents.join(",")).into_bytes(),
        media,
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
