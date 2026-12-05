use worker::{Env, Response, Result};

use crate::features::editor::{auth::Session, change::audit};
use crate::platform::{http, input};

mod guard;

const SESSION: &str = "EXISTS(
    SELECT 1 FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id
    WHERE s.id=?2 AND s.expires_at>?3 AND s.admin_id=?4 AND s.revoked_at IS NULL
      AND u.disabled=0
)";

#[derive(serde::Deserialize)]
struct State {
    authorized: u8,
    present: u8,
}

pub async fn remove(
    env: &Env,
    session: &Session,
    name: &str,
    id: &str,
) -> Result<Response> {
    let Some(resource) = guard::resource(name) else {
        return http::not_found();
    };

    let db = env.d1("DB")?;
    let now = input::instant(input::epoch());
    let args = [
        id.into(),
        session.id.clone().into(),
        now.clone().into(),
        session.admin_id.clone().into(),
    ];
    let delete = db
        .prepare(format!(
            "DELETE FROM {} AS entry WHERE entry.id=?1 AND {SESSION} AND {} RETURNING id",
            resource.table, resource.guard,
        ))
        .bind(&args)?;
    let record = audit(&db, session, "delete", resource.label, id, &now)?;
    let state = db
        .prepare(format!(
            "SELECT {SESSION} AS authorized,
         EXISTS(SELECT 1 FROM {} WHERE id=?1) AS present",
            resource.table,
        ))
        .bind(&args)?;
    let result = db.batch(vec![delete, record, state]).await?;

    if let Some(deleted) = result.first()
        && !deleted.results::<serde_json::Value>()?.is_empty()
    {
        return Response::from_json(&serde_json::json!({"id":id,"deleted":true}));
    }

    let state = match result.last() {
        Some(result) => result.results::<State>()?.into_iter().next(),
        None => None,
    };

    failure(state)
}

fn failure(state: Option<State>) -> Result<Response> {
    match state {
        Some(State { authorized: 0, .. }) => {
            http::problem(401, "UNAUTHORIZED", "Entre na área editorial.")
        }
        Some(State { present: 0, .. }) => http::not_found(),
        Some(_) => http::problem(
            409,
            "RESOURCE_IN_USE",
            "O conteúdo ainda está vinculado a outro item.",
        ),
        None => http::problem(500, "INTERNAL", "Não foi possível conferir a operação."),
    }
}
