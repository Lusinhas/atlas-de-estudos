use crate::platform::database::{text, value};
use crate::platform::http;
use serde_json::Value;
use worker::{D1Database, Response, Result};

pub(in crate::platform::routes) fn output(value: Option<Value>) -> Result<Response> {
    match value {
        Some(value) => Response::from_json(&value),
        None => http::not_found(),
    }
}

pub(in crate::platform::routes) async fn published(
    db: &D1Database,
    item: Option<Value>,
    id: &str,
    table: &str,
) -> Result<Response> {
    if item.is_some() {
        return output(item);
    }
    let query = match table {
        "questions" => "SELECT 'true' AS data FROM questions WHERE id=? LIMIT 1",
        _ => "SELECT 'true' AS data FROM essay_prompts WHERE id=?1 OR slug=?1 LIMIT 1",
    };
    if value(db, query, &[text(id)]).await? == true {
        http::problem(
            409,
            "TRANSCRIPTION_PENDING",
            "A transcrição deste material está em conferência.",
        )
    } else {
        http::not_found()
    }
}
