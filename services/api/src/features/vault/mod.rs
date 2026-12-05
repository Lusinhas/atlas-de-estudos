use worker::{Env, Method, Request, Response, Result};

use crate::platform::http;

mod accounts;
mod identity;
mod records;
mod sync;

pub async fn dispatch(req: Request, env: &Env, path: &[&str]) -> Result<Response> {
    if path == ["cofres"] && req.method() == Method::Post {
        return accounts::create(req, env).await;
    }

    let access = match identity::authenticate(&req, env).await? {
        Ok(access) => access,
        Err(response) => return Ok(response),
    };
    let db = env.d1("DB")?;
    match (req.method(), path) {
        (Method::Get, ["cofres", "meu"]) => accounts::status(&db, access).await,
        (Method::Post, ["cofres", "autenticar"]) => accounts::status(&db, access).await,
        (Method::Delete, ["cofres", "meu"]) => accounts::erase(&db, &access.id).await,
        (Method::Post, ["cofres", "aparelhos"]) => {
            accounts::attach(req, &db, &access.id).await
        }
        (Method::Delete, ["cofres", "aparelhos", id]) => {
            accounts::detach(&db, &access.id, id).await
        }
        (Method::Get, ["sincronizacao", "receber"]) => {
            sync::pull(&req, &db, &access.id).await
        }
        (Method::Post, ["sincronizacao", "enviar"]) => {
            sync::push(req, &db, &access.id).await
        }
        _ => http::not_found(),
    }
}
