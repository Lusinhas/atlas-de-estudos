use worker::{Env, Method, Request, Response, Result};

use crate::features::media;
use crate::platform::http::{not_found, problem};

pub(crate) use change::audit;

mod archive;
pub(crate) mod auth;
mod catalog;
mod change;
mod records;

pub async fn dispatch(req: Request, env: &Env, route: &[&str]) -> Result<Response> {
    if route == ["login"] && req.method() == Method::Post {
        return auth::login(req, env).await;
    }

    let Some(session) = auth::load(&req, env).await? else {
        return problem(401, "UNAUTHORIZED", "Entre na área editorial.");
    };

    if !matches!(req.method(), Method::Get | Method::Head)
        && !session.permits(&req, env)?
    {
        return problem(403, "CSRF", "A autorização da operação expirou.");
    }

    match (req.method(), route) {
        (Method::Get, ["me"]) => Response::from_json(&session.payload()),
        (Method::Post, ["logout"]) => auth::logout(&req, env, &session).await,
        (Method::Post, [resource @ ("questions" | "lessons" | "exams" | "essays")]) => {
            records::write(req, env, &session, resource, None).await
        }
        (Method::Put, [resource, id]) => {
            records::write(req, env, &session, resource, Some(id)).await
        }
        (Method::Post, ["institutions"]) => {
            change::institution(req, env, &session).await
        }
        (Method::Patch, ["questions", id]) => {
            change::hints(req, env, &session, id).await
        }
        (Method::Patch, ["questions", id, "hints"]) => {
            change::hints(req, env, &session, id).await
        }
        (Method::Post, ["assets"]) => media::upload(req, env, &session).await,
        (Method::Delete, ["assets", id]) => media::remove(env, &session, id).await,
        (Method::Delete, ["questions", id]) => change::remove(env, &session, id).await,
        (Method::Post, ["import"]) => archive::import(req, env, &session).await,
        (Method::Get, ["export", "plan"]) => archive::plan(&req, env).await,
        (Method::Get, ["export", "part"]) => archive::part(&req, env).await,
        (Method::Get, [resource]) => catalog::list(&req, env, resource).await,
        (Method::Get, [resource, id]) => catalog::detail(env, resource, id).await,
        _ => not_found(),
    }
}
