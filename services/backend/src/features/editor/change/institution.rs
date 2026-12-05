use serde::Deserialize;
use serde_json::{Value, json};
use worker::{Env, Request, Response, Result};

use super::audit::{audit, invalid, text};
use crate::features::editor::auth::Session;
use crate::platform::{http::problem, input};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct Institution {
    slug: String,
    name: String,
    short_name: String,
}

pub async fn institution(
    mut req: Request,
    env: &Env,
    session: &Session,
) -> Result<Response> {
    let body: Institution = match input::json(&mut req, 4096).await? {
        Ok(body) => body,
        Err(response) => return Ok(response),
    };
    let slug = body.slug.trim();
    let name = body.name.trim();
    let short = body.short_name.trim();
    if slug.len() > 100
        || !slug.split('-').all(|part| {
            !part.is_empty()
                && part
                    .bytes()
                    .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit())
        })
        || !text(name, 160)
        || !text(short, 32)
    {
        return invalid();
    }

    let db = env.d1("DB")?;
    let id = uuid::Uuid::new_v4().to_string();
    let now = input::instant(input::epoch());
    let insert = db.prepare(
        "INSERT INTO institutions(id,slug,name,short_name,created_at)
         SELECT ?1,?2,?3,?4,?5
         WHERE EXISTS(SELECT 1 FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id
           WHERE s.id=?6 AND s.expires_at>?5 AND s.revoked_at IS NULL AND u.disabled=0)
         ON CONFLICT(slug) DO NOTHING RETURNING id",
    ).bind(&[id.clone().into(), slug.into(), name.into(), short.into(), now.clone().into(),
              session.id.clone().into()])?;
    let result = db
        .batch(vec![
            insert,
            audit(&db, session, "create", "institution", &id, &now)?,
        ])
        .await?;
    if let Some(change) = result.first()
        && !change.results::<Value>()?.is_empty()
    {
        return response_institution(&id, slug, name, short, &now, 201);
    }

    if let Some(existing) = db.prepare(
        "SELECT id,created_at AS createdAt FROM institutions WHERE slug=? AND name=? AND short_name=?",
    ).bind(&[slug.into(), name.into(), short.into()])?.first::<Value>(None).await?
       && let (Some(id), Some(at)) = (existing["id"].as_str(), existing["createdAt"].as_str())
    {
        return response_institution(id, slug, name, short, at, 200);
    }

    problem(
        409,
        "CONFLICT",
        "O identificador da instituição está indisponível.",
    )
}

fn response_institution(
    id: &str,
    slug: &str,
    name: &str,
    short: &str,
    at: &str,
    status: u16,
) -> Result<Response> {
    Ok(Response::from_json(&json!({
        "institution": {"id": id, "slug": slug, "name": name, "shortName": short, "createdAt": at}
    }))?.with_status(status))
}
