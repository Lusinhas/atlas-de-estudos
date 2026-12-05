use axum::{
    body::Body,
    extract::{Path, State},
    http::{Method, StatusCode},
    response::Response,
};

use super::range;
use crate::platform::store::text;
use crate::transport::Error;

#[worker::send]
pub async fn read(
    State(env): State<worker::Env>,
    Path(key): Path<String>,
    headers: axum::http::HeaderMap,
    method: Method,
) -> Result<Response, Error> {
    let db = crate::platform::store::Store::open(&env)?;
    let row = db
        .one(
            "SELECT coalesce(object_key,key) location,mime FROM assets WHERE key=?",
            &[&key],
        )
        .await?;
    let bucket = env.bucket("MEDIA")?;
    let key = text(&row, "location");
    let meta = bucket.head(key).await?.ok_or_else(Error::missing)?;
    let size = meta.size();
    let etag = meta.http_etag();
    let conditions =
        super::condition::Conditions::new(&headers, &etag, meta.uploaded());
    let mut response = Response::builder()
        .header("etag", &etag)
        .header("last-modified", conditions.modified())
        .header("accept-ranges", "bytes")
        .header("cache-control", "public, max-age=3600")
        .header("content-type", text(&row, "mime"))
        .header("content-security-policy", "default-src 'none'; sandbox");

    if let Some(status) = conditions.status() {
        return Ok(response.status(status).body(Body::empty()).unwrap());
    }

    let range = conditions.range();
    let mut get = bucket.get(key);

    if let Some(header) = range {
        let Some((start, end)) = range::interval(header, size) else {
            return Ok(response
                .status(StatusCode::RANGE_NOT_SATISFIABLE)
                .header("content-range", format!("bytes */{size}"))
                .body(Body::empty())
                .unwrap());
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

    let body = if method == Method::HEAD {
        Body::empty()
    } else {
        let object = get.execute().await?.ok_or_else(Error::missing)?;
        let data = object.body().ok_or_else(Error::missing)?;

        match data.response_body()? {
            worker::ResponseBody::Stream(stream) => {
                Body::new(worker::Body::new(stream))
            }
            _ => Body::empty(),
        }
    };

    Ok(response.body(body).unwrap())
}
