use axum::{
    body::Body,
    extract::{Path, State},
    http::{HeaderMap, Method, StatusCode, response::Builder},
    response::Response,
};
use serde_json::Value;
use worker::{Bucket, Object};

use super::{condition::Conditions, range};
use atlas_infrastructure::data::store::text;
use atlas_interface::response::Failure;

const CONDITIONS: [&str; 5] = [
    "if-match",
    "if-none-match",
    "if-modified-since",
    "if-unmodified-since",
    "range",
];

#[worker::send]
pub async fn read(
    State(env): State<worker::Env>,
    Path(key): Path<String>,
    headers: HeaderMap,
    method: Method,
) -> Result<Response, Failure> {
    let db = atlas_infrastructure::data::store::Store::open(&env)?;
    let row = db
        .one(
            "SELECT coalesce(object_key,key) location,mime FROM assets WHERE key=?",
            &[&key],
        )
        .await?;
    let bucket = env.bucket("MEDIA")?;
    let plain = !CONDITIONS.iter().any(|name| headers.contains_key(*name));

    if method == Method::GET && plain {
        return whole(&bucket, &row).await;
    }

    conditional(&bucket, &row, &headers, method).await
}

async fn whole(bucket: &Bucket, row: &Value) -> Result<Response, Failure> {
    let object = bucket
        .get(text(row, "location"))
        .execute()
        .await?
        .ok_or_else(Failure::missing)?;
    let modified: worker::js_sys::Date = object.uploaded().into();
    let response = base(row, &object.http_etag(), modified.to_utc_string().into())
        .header("content-length", object.size());

    Ok(response.body(stream(&object)?).unwrap())
}

async fn conditional(
    bucket: &Bucket,
    row: &Value,
    headers: &HeaderMap,
    method: Method,
) -> Result<Response, Failure> {
    let key = text(row, "location");
    let meta = bucket.head(key).await?.ok_or_else(Failure::missing)?;
    let size = meta.size();
    let etag = meta.http_etag();
    let conditions = Conditions::new(headers, &etag, meta.uploaded());
    let mut response = base(row, &etag, conditions.modified());

    if let Some(status) = conditions.status() {
        return Ok(response.status(status).body(Body::empty()).unwrap());
    }

    let mut get = bucket.get(key);

    if let Some(header) = conditions.range() {
        let Some((start, end)) = range::interval(header, size) else {
            return Ok(unsatisfiable(response, size));
        };
        let length = end - start + 1;

        response = response
            .status(StatusCode::PARTIAL_CONTENT)
            .header("content-length", length)
            .header("content-range", format!("bytes {start}-{end}/{size}"));
        get = get.range(worker::Range::OffsetWithLength {
            offset: start,
            length,
        });
    } else {
        response = response.header("content-length", size);
    }

    if method == Method::HEAD {
        return Ok(response.body(Body::empty()).unwrap());
    }

    let object = get.execute().await?.ok_or_else(Failure::missing)?;

    Ok(response.body(stream(&object)?).unwrap())
}

fn base(row: &Value, etag: &str, modified: String) -> Builder {
    Response::builder()
        .header("etag", etag)
        .header("last-modified", modified)
        .header("accept-ranges", "bytes")
        .header("cache-control", "public, max-age=3600")
        .header("content-type", text(row, "mime"))
        .header("content-security-policy", "default-src 'none'; sandbox")
}

fn stream(object: &Object) -> Result<Body, Failure> {
    let data = object.body().ok_or_else(Failure::missing)?;

    Ok(match data.response_body()? {
        worker::ResponseBody::Stream(stream) => Body::new(worker::Body::new(stream)),
        _ => Body::empty(),
    })
}

fn unsatisfiable(response: Builder, size: u64) -> Response {
    response
        .status(StatusCode::RANGE_NOT_SATISFIABLE)
        .header("content-range", format!("bytes */{size}"))
        .body(Body::empty())
        .unwrap()
}
