use serde_json::{Value, json};
use worker::{Env, Response, Result};

use super::audit;
use crate::features::editor::auth::Session;
use crate::platform::{
    http::{not_found, problem},
    input,
};

pub async fn remove(env: &Env, session: &Session, id: &str) -> Result<Response> {
    let db = env.d1("DB")?;
    let now = input::instant(input::epoch());
    let remove = db
        .prepare(
            "DELETE FROM questions AS q WHERE q.id=?1
         AND NOT EXISTS(SELECT 1 FROM training_items t WHERE t.question_id=q.id)
         AND NOT EXISTS(SELECT 1 FROM lesson_studies l
           WHERE instr(l.document,q.id)>0 OR instr(l.document,nullif(q.source_key,''))>0)
         AND NOT EXISTS(SELECT 1 FROM lessons l
           WHERE instr(l.content,q.id)>0 OR instr(l.content,nullif(q.source_key,''))>0)
         AND EXISTS(SELECT 1 FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id
           WHERE s.id=?2 AND s.expires_at>?3 AND s.revoked_at IS NULL AND u.disabled=0)
         RETURNING id",
        )
        .bind(&[id.into(), session.id.clone().into(), now.clone().into()])?;
    let mut statements =
        vec![remove, audit(&db, session, "delete", "question", id, &now)?];
    for table in ["question_choices", "question_solutions"] {
        statements.push(db.prepare(format!(
            "DELETE FROM {table} WHERE question_id=?1
             AND NOT EXISTS(SELECT 1 FROM questions WHERE id=?1)
             AND EXISTS(SELECT 1 FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id
               WHERE s.id=?2 AND s.expires_at>?3 AND s.revoked_at IS NULL AND u.disabled=0)"
        )).bind(&[id.into(), session.id.clone().into(), now.clone().into()])?);
    }
    let changes = db.batch(statements).await?;
    if let Some(result) = changes.first()
        && !result.results::<Value>()?.is_empty()
    {
        return Response::from_json(&json!({"id":id,"deleted":true}));
    }

    if db
        .prepare("SELECT id FROM questions WHERE id=?")
        .bind(&[id.into()])?
        .first::<String>(Some("id"))
        .await?
        .is_none()
    {
        return not_found();
    }

    problem(
        409,
        "RESOURCE_IN_USE",
        "A questão ainda está vinculada a material de estudo.",
    )
}
