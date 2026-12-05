use worker::{Env, Result};

pub use reading::download;
pub use removal::remove;
pub use writing::upload;
pub(crate) use writing::{Upload, digest_matches, reserve};

mod reading;
mod removal;
mod writing;

pub fn valid_key(key: &str) -> bool {
    !key.is_empty()
        && key.len() <= 512
        && key.split('/').all(|part| {
            !matches!(part, "" | "." | "..")
                && part.bytes().all(|b| {
                    b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_' | b'.')
                })
        })
}

pub fn url(key: &str) -> String {
    match key.strip_prefix("media/") {
        Some(path) => format!("/api/acervo/midia/{path}"),
        None => format!("/api/acervo/{key}"),
    }
}

pub fn mime(value: &str) -> &str {
    match value {
        "application/pdf" | "audio/flac" | "image/avif" | "image/gif"
        | "image/jpeg" | "image/png" | "image/svg+xml" | "image/webp" => value,
        _ => "application/octet-stream",
    }
}

pub async fn reconcile(env: &Env) -> Result<()> {
    let (uploads, retired) =
        futures_util::future::join(writing::reconcile(env), removal::sweep(env)).await;
    uploads?;
    retired
}
