use axum::{
    body::Body,
    extract::{Path, State},
    http::{HeaderMap, Method, StatusCode, header},
    response::{IntoResponse, Response},
};
use serde_json::json;
use worker::Env;

use crate::queries::accounts::site::store::location;
use atlas_infrastructure::data::store::{Db, text};
use atlas_interface::{
    request::fresh,
    response::{Failure, Result},
};

const READ: &str = "SELECT mime, bytes FROM site_icons WHERE key = ?1";

const IMMUTABLE: &str = "public, max-age=31536000, immutable";

const SANDBOX: &str = "default-src 'none'; sandbox";

struct Stored {
    mime: String,
    length: u64,
    etag: String,
}

#[worker::send]
pub(crate) async fn serve(
    State(env): State<Env>,
    Path(key): Path<String>,
    headers: HeaderMap,
    method: Method,
) -> Result<Response> {
    let stored = Stored::find(&env, &key).await?;

    if fresh(&headers, &stored.etag) {
        return Ok(stored.reply(None));
    }

    let body = if method == Method::HEAD {
        Body::empty()
    } else {
        Body::from(object(&env, &key).await?)
    };

    Ok(stored.reply(Some(body)))
}

impl Stored {
    async fn find(env: &Env, key: &str) -> Result<Self> {
        let digest = digest(key).ok_or_else(Failure::missing)?;
        let row = Db::open(env)?
            .one(READ, &[json!(key)])
            .await?
            .ok_or_else(Failure::missing)?;
        let length = row["bytes"].as_u64().ok_or_else(Failure::missing)?;

        Ok(Self {
            mime: text(&row, "mime").to_owned(),
            length,
            etag: format!("\"{digest}\""),
        })
    }

    fn reply(self, body: Option<Body>) -> Response {
        let fields = [
            (header::CONTENT_TYPE, self.mime),
            (header::CACHE_CONTROL, IMMUTABLE.to_owned()),
            (header::ETAG, self.etag),
            (header::CONTENT_SECURITY_POLICY, SANDBOX.to_owned()),
        ];

        let Some(body) = body else {
            return (StatusCode::NOT_MODIFIED, fields).into_response();
        };
        let length = [(header::CONTENT_LENGTH, self.length.to_string())];

        (StatusCode::OK, fields, length, body).into_response()
    }
}

fn digest(key: &str) -> Option<&str> {
    let (digest, extension) = key.split_once('.')?;
    let hexadecimal = digest.len() == 64
        && digest
            .bytes()
            .all(|byte| byte.is_ascii_digit() || (b'a'..=b'f').contains(&byte));

    (hexadecimal && matches!(extension, "png" | "jpg" | "webp")).then_some(digest)
}

async fn object(env: &Env, key: &str) -> Result<Vec<u8>> {
    let stored = env.bucket("MEDIA")?.get(location(key)).execute().await?;
    let object = stored.ok_or_else(Failure::missing)?;
    let body = object.body().ok_or_else(Failure::missing)?;

    Ok(body.bytes().await?)
}
