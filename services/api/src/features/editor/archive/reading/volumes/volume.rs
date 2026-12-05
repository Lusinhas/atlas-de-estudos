use serde::Deserialize;
use serde_json::json;
use worker::{Env, Response, Result};

use super::super::super::format::{Section, encode};
use super::media::media;
use crate::platform::http::problem;

#[derive(Deserialize)]
pub struct Row {
    pub(super) record: String,
    pub(super) location: Option<String>,
}

pub(super) async fn volume(
    env: &Env,
    section: Section,
    number: usize,
    expected: &str,
    results: Vec<Row>,
) -> Result<Response> {
    let content = format!("content/{}.json", section.name);
    let records = results
        .iter()
        .map(|row| row.record.as_str())
        .collect::<Vec<_>>();
    let data = format!("[{}]", records.join(","));
    let files = match media(env, &results).await? {
        Ok(files) => files,
        Err(response) => return Ok(response),
    };
    let manifest = manifest(section, number, expected);
    let data = match encode(manifest.as_bytes(), &content, data.as_bytes(), &files) {
        Ok(data) => data,
        Err(_) => {
            return problem(413, "PAYLOAD_TOO_LARGE", "O volume excede o limite.");
        }
    };

    let mut response = Response::from_bytes(data)?;
    response
        .headers_mut()
        .set("content-type", "application/gzip")?;
    response.headers_mut().set(
        "content-disposition",
        &format!(
            "attachment; filename=\"atlas-{number:05}-{}.tar.gz\"",
            section.name
        ),
    )?;
    Ok(response)
}

pub(crate) fn manifest(section: Section, number: usize, expected: &str) -> String {
    json!({
        "format":"atlas-package","version":1,
        "files":{section.name: format!("content/{}.json", section.name)},
        "volume":{"section":section.name,"number":number,"revision":expected},
    })
    .to_string()
}
