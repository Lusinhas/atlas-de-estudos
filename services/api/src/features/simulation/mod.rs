use worker::{Env, Method, Request, Response, Result};

use crate::platform::http;

#[cfg(test)]
pub(crate) use grading::valid_submission;

mod grading;
mod paper;

const MAX_ITEMS: u32 = 60;
const VERSION: &str = "coalesce(v.version,'initial')";
const RESERVED: &str = "reserved AS MATERIALIZED (
    SELECT DISTINCT a.value->>'$.sourceKey' AS key
    FROM lesson_studies st,json_each(st.document,'$.assessment') a
    WHERE a.value->>'$.sourceKey' IS NOT NULL)";
const ELIGIBLE: &str = "
    q.kind = 'objetiva' AND length(upper(trim(q.answer))) = 1
    AND coalesce(q.metadata ->> '$.keyDisputed',0) = 0
    AND coalesce(q.metadata ->> '$.transcription.keyDisputed',0) = 0
    AND coalesce(q.metadata ->> '$.annulled',0) = 0
    AND coalesce(q.metadata ->> '$.transcription.annulled',0) = 0
    AND EXISTS (SELECT 1 FROM question_choices c
                WHERE c.question_id=q.id AND c.letter=upper(trim(q.answer)))
    AND EXISTS (SELECT 1 FROM question_choices c
                WHERE c.question_id=q.id AND c.letter<>upper(trim(q.answer)))
    AND (q.source_key IS NULL OR q.source_key NOT IN (SELECT key FROM reserved))";

pub async fn dispatch(req: Request, env: &Env, path: &[&str]) -> Result<Response> {
    let db = env.d1("DB")?;
    match (req.method(), path) {
        (Method::Get, ["simulations"]) => paper::draw(&db, req.url()?).await,
        (Method::Get, ["simulations", id]) => paper::read(&db, id).await,
        (Method::Post, ["simulations"]) => grading::grade(&db, req).await,
        (_, ["simulations"] | ["simulations", _]) => {
            http::problem(405, "METHOD_NOT_ALLOWED", "Método indisponível.")
        }
        _ => http::not_found(),
    }
}
