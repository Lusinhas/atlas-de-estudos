use worker::{Headers, Object, Response, Result, js_sys::Date};

use crate::features::media;

type Bounds = (u64, u64);

pub fn last_modified(record: &Object) -> String {
    Date::from(record.uploaded()).to_utc_string().into()
}

pub fn send(
    record: &Object,
    kind: &str,
    status: u16,
    range: Option<Bounds>,
) -> Result<Response> {
    let mime = media::mime(kind);
    let headers = Headers::new();
    for (name, value) in [
        ("Content-Type", mime),
        ("Accept-Ranges", "bytes"),
        ("Content-Security-Policy", "sandbox; default-src 'none'"),
        (
            "Cache-Control",
            if status >= 400 {
                "no-store"
            } else {
                "public, max-age=3600"
            },
        ),
    ] {
        headers.set(name, value)?;
    }
    headers.set("ETag", &record.http_etag())?;
    headers.set("Last-Modified", &last_modified(record))?;
    if mime == "application/octet-stream" {
        headers.set("Content-Disposition", "attachment")?;
    }

    let mut length = if status >= 400 { 0 } else { record.size() };
    if let Some((start, end)) = range {
        length = end - start + 1;
        headers.set(
            "Content-Range",
            &format!("bytes {start}-{end}/{}", record.size()),
        )?;
    } else if status == 416 {
        headers.set("Content-Range", &format!("bytes */{}", record.size()))?;
    }
    headers.set("Content-Length", &length.to_string())?;

    let response = if status == 200 || status == 206 {
        match record.body() {
            Some(body) => Response::from_stream(body.stream()?)?,
            None => Response::empty()?,
        }
    } else {
        Response::empty()?
    };

    Ok(response.with_headers(headers).with_status(status))
}
