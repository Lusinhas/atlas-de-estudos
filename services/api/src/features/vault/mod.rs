use worker::{Env, Method, Request, Response, Result};

use crate::platform::http;

mod accounts;
mod identity;
mod records;
mod sync;

pub async fn dispatch(req: Request, env: &Env, path: &[&str]) -> Result<Response> {
    if path == ["vaults"] && req.method() == Method::Post {
        return accounts::create(req, env).await;
    }

    let access = match identity::authenticate(&req, env).await? {
        Ok(access) => access,
        Err(response) => return Ok(response),
    };
    let db = env.d1("DB")?;
    match (req.method(), path) {
        (Method::Get, ["vaults", "me"]) => accounts::status(&db, access).await,
        (Method::Post, ["vaults", "authenticate"]) => {
            accounts::status(&db, access).await
        }
        (Method::Delete, ["vaults", "me"]) => accounts::erase(&db, &access.id).await,
        (Method::Post, ["vaults", "devices"]) => {
            accounts::attach(req, &db, &access.id).await
        }
        (Method::Delete, ["vaults", "devices", id]) => {
            accounts::detach(&db, &access.id, id).await
        }
        (Method::Get, ["sync", "pull"]) => sync::pull(&req, &db, &access.id).await,
        (Method::Post, ["sync", "push"]) => sync::push(req, &db, &access.id).await,
        _ => http::not_found(),
    }
}
