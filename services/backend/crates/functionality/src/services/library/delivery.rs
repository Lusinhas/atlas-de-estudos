use axum::{
    body::Body,
    http::{HeaderMap, Method, response::Builder},
    response::Response,
};
use serde_json::Value;
use worker::{Bucket, Object, ResponseBody, js_sys::Date};

use crate::models::library::{Conditions, range::window};
use atlas_infrastructure::queries::text;
use atlas_interface::models::Failure;

pub(crate) async fn whole(bucket: &Bucket, row: &Value) -> Result<Response, Failure> {
    let object = bucket
        .get(text(row, "location"))
        .execute()
        .await?
        .ok_or_else(Failure::missing)?;
    let modified: Date = object.uploaded().into();
    let response = base(row, &object.http_etag(), modified.to_utc_string().into())
        .header("content-length", object.size());

    Ok(response.body(stream(&object)?).unwrap())
}

pub(crate) async fn conditional(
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
    let response = base(row, &etag, conditions.modified());

    if let Some(status) = conditions.status() {
        return Ok(response.status(status).body(Body::empty()).unwrap());
    }

    let request = bucket.get(key);
    let (response, request) = match window(response, request, &conditions, size) {
        Ok(parts) => parts,
        Err(refused) => return Ok(refused),
    };

    if method == Method::HEAD {
        return Ok(response.body(Body::empty()).unwrap());
    }

    let object = request.execute().await?.ok_or_else(Failure::missing)?;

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
        ResponseBody::Stream(stream) => Body::new(worker::Body::new(stream)),
        _ => Body::empty(),
    })
}
