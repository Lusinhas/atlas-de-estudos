use serde_json::{Value, json};
use uuid::Uuid;
use worker::{Env, Response, Result};

use super::usage::IN_USE;
use crate::features::editor::{audit, auth::Session};
use crate::platform::{
    http::{not_found, problem},
    input,
};

pub async fn remove(env: &Env, session: &Session, id: &str) -> Result<Response> {
    let db = env.d1("DB")?;
    let now = input::instant(input::epoch());
    let marker = format!("@atlas/{}", Uuid::new_v4());
    let retire = db
        .prepare(format!(
        "INSERT INTO asset_generations(key,location,retired,asset_id)
         SELECT a.key,?1,coalesce(a.object_key,a.key),a.id FROM assets a
         WHERE a.id=?2 AND NOT ({IN_USE})
         AND EXISTS(SELECT 1 FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id
           WHERE s.id=?3 AND s.expires_at>?4 AND s.revoked_at IS NULL AND u.disabled=0)"
    ))
        .bind(&[
            marker.clone().into(),
            id.into(),
            session.id.clone().into(),
            now.clone().into(),
        ])?;
    let delete = db
        .prepare(
            "DELETE FROM assets WHERE id=?1
         AND EXISTS(SELECT 1 FROM asset_generations WHERE location=?2 AND asset_id=?1)
         RETURNING id",
        )
        .bind(&[id.into(), marker.into()])?;
    let changed = db
        .batch(vec![
            retire,
            delete,
            audit(&db, session, "delete", "asset", id, &now)?,
        ])
        .await?;

    if let Some(result) = changed.get(1)
        && !result.results::<Value>()?.is_empty()
    {
        return Response::from_json(&json!({"id":id,"deleted":true}));
    }

    if db
        .prepare("SELECT id FROM assets WHERE id=?")
        .bind(&[id.into()])?
        .first::<String>(Some("id"))
        .await?
        .is_none()
    {
        return not_found();
    }

    problem(
        409,
        "ASSET_IN_USE",
        "A mídia ainda está vinculada ao acervo.",
    )
}
