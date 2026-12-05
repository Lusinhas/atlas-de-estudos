use serde::Deserialize;
use serde_json::{Value, json};
use worker::{Env, Request, Response, Result};

use super::audit::{audit, invalid, text};
use crate::features::editor::{auth::Session, catalog};
use crate::platform::{
    http::{self, problem},
    input,
};

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Hints {
    hints: Vec<String>,
}

#[derive(Deserialize)]
#[serde(untagged, deny_unknown_fields)]
enum QuestionEdit {
    Metadata { metadata: Hints },
    Hints(Hints),
}

pub async fn hints(
    mut req: Request,
    env: &Env,
    session: &Session,
    id: &str,
) -> Result<Response> {
    let patch: QuestionEdit = match input::json(&mut req, 8192).await? {
        Ok(patch) => patch,
        Err(response) => return Ok(response),
    };
    let values = match patch {
        QuestionEdit::Metadata { metadata } | QuestionEdit::Hints(metadata) => {
            metadata.hints
        }
    };
    if values.len() > 2 || values.iter().any(|hint| !text(hint.trim(), 500)) {
        return invalid();
    }
    let values = json!(values.iter().map(|hint| hint.trim()).collect::<Vec<_>>());
    let db = env.d1("DB")?;
    let now = input::instant(input::epoch());
    let update = db.prepare(
        "UPDATE questions SET metadata=json_set(metadata,'$.hints',json(?1))
         WHERE id=?2 AND CASE WHEN json_valid(metadata) THEN json_type(metadata)='object' END
         AND EXISTS(SELECT 1 FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id
           WHERE s.id=?3 AND s.expires_at>?4 AND s.revoked_at IS NULL AND u.disabled=0) RETURNING id",
    ).bind(&[values.to_string().into(), id.into(), session.id.clone().into(), now.clone().into()])?;
    let result = db
        .batch(vec![
            update,
            audit(&db, session, "update", "question", id, &now)?,
        ])
        .await?;
    if let Some(change) = result.first()
        && !change.results::<Value>()?.is_empty()
    {
        return catalog::detail(env, "questions", id).await;
    }

    if db
        .prepare("SELECT id FROM questions WHERE id=?")
        .bind(&[id.into()])?
        .first::<String>(Some("id"))
        .await?
        .is_none()
    {
        return http::not_found();
    }

    problem(409, "CONFLICT", "Não foi possível atualizar as pistas.")
}
