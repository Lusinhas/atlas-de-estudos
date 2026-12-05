use worker::{Env, Request, Response, Result};

use super::super::super::format::{Section, projection};
use super::super::context::{PER_PART, revision};
use super::volume::{Row, volume};
use crate::platform::http::problem;

pub async fn part(req: &Request, env: &Env) -> Result<Response> {
    let url = req.url()?;
    let fields: std::collections::HashMap<_, _> = url.query_pairs().collect();
    let Some(section) = fields.get("section").and_then(|name| Section::find(name))
    else {
        return invalid();
    };
    let Some(number) = fields
        .get("number")
        .and_then(|v| v.parse::<usize>().ok())
        .filter(|v| *v > 0)
    else {
        return invalid();
    };
    let size = if section.name == "assets" {
        1
    } else {
        PER_PART
    };
    let Some(offset) = fields
        .get("offset")
        .and_then(|v| v.parse::<usize>().ok())
        .filter(|v| *v <= 1_000_000 && v.is_multiple_of(size))
    else {
        return invalid();
    };
    let Some(expected) = fields.get("revision") else {
        return invalid();
    };

    let db = env.d1("DB")?;
    if revision(&db).await?.as_str() != expected.as_ref() {
        return conflict();
    }

    let row = projection(&db, section).await?;
    let key = if section.name == "assets" {
        "coalesce(e.object_key,e.key)"
    } else {
        "NULL"
    };
    let results = db.prepare(format!(
        "SELECT {row} AS record,{key} AS location FROM {} e ORDER BY {} LIMIT ? OFFSET ?",
        section.table, section.key.iter().map(|key| format!("e.{key}")).collect::<Vec<_>>().join(","),
    )).bind(&[(size as f64).into(), (offset as f64).into()])?.all().await?.results::<Row>()?;
    if results.is_empty() {
        return crate::platform::http::not_found();
    }

    let response = volume(env, section, number, expected, results).await?;

    if revision(&db).await?.as_str() != expected.as_ref() {
        return conflict();
    }
    Ok(response)
}

fn invalid() -> Result<Response> {
    problem(400, "INVALID_INPUT", "Volume de exportação inválido.")
}

fn conflict() -> Result<Response> {
    problem(
        409,
        "CONFLICT",
        "O acervo mudou. Gere a exportação novamente.",
    )
}
