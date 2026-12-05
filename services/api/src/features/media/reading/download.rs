use std::result::Result as StdResult;

use serde::Deserialize;
use worker::{Conditional, Env, Method, Range, Request, Response, Result};

use super::{response, selection};
use crate::features::media::valid_key;
use crate::platform::http::{not_found, problem};

#[derive(Deserialize)]
struct Asset {
    mime: String,
    location: String,
}

pub async fn download(req: Request, env: &Env, route: &[&str]) -> Result<Response> {
    if !matches!(req.method(), Method::Get | Method::Head) {
        return not_found();
    }
    let raw = route.join("/");
    let key = match raw.strip_prefix("midia/") {
        Some(suffix) => format!("media/{suffix}"),
        None => raw,
    };
    if !valid_key(&key) {
        return problem(400, "INVALID_INPUT", "Caminho de mídia inválido.");
    }

    let db = env.d1("DB")?;
    let Some(asset) = db
        .prepare(
            "SELECT mime,coalesce(object_key,key) AS location FROM assets WHERE key=?",
        )
        .bind(&[key.into()])?
        .first::<Asset>(None)
        .await?
    else {
        return not_found();
    };
    let bucket = env.bucket("MEDIA")?;
    let Some(head) = bucket.head(&asset.location).await? else {
        return not_found();
    };

    let etag = head.http_etag();
    let last_modified = response::last_modified(&head);
    if let Some(status) = selection::preconditions(&req, &etag, &last_modified)? {
        return response::send(&head, &asset.mime, status, None);
    }

    if req.method() == Method::Head {
        return response::send(&head, &asset.mime, 200, None);
    }

    let range = selection::selection(&req, head.size(), &etag, &last_modified)?;
    if matches!(range, Some(Err(()))) {
        return response::send(&head, &asset.mime, 416, None);
    }

    let mut read = bucket.get(asset.location).only_if(Conditional {
        etag_matches: Some(head.etag()),
        ..Conditional::default()
    });
    let bounds = range.and_then(StdResult::ok);
    if let Some((offset, end)) = bounds {
        read = read.range(Range::OffsetWithLength {
            offset,
            length: end - offset + 1,
        });
    }

    let Some(object) = read.execute().await? else {
        return not_found();
    };
    if object.body().is_none() {
        return response::send(&object, &asset.mime, 412, None);
    }

    response::send(
        &object,
        &asset.mime,
        if bounds.is_some() { 206 } else { 200 },
        bounds,
    )
}
