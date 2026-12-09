use axum::{extract::Request, response::Response};
use serde_json::{Value, json};

use super::{Identity, attach, token};
use crate::models::accounts::session::view;
use crate::queries::accounts::student::session::{self, Opening};
use atlas_infrastructure::{
    queries::Db,
    services::crypto::{hash, random},
};
use atlas_interface::models::{Result, reply};

const FULL: u32 = 28_800;
const PENDING: u32 = 300;

pub(crate) async fn issue(
    db: &Db,
    req: &Request,
    user: &Value,
    methods: &[&str],
    policy: Value,
    remember: bool,
    email_override: Option<bool>,
) -> Result<Response> {
    let pending = !methods.is_empty();
    let level = if pending { "pending" } else { "full" };
    let seconds = if pending { PENDING } else { FULL };
    let secret = random(32);

    let mut writes = vec![session::eligible(db, user, pending, email_override)?];
    if let Some(old) = token(req) {
        writes.push(session::discard(db, &old)?);
    }

    let opening = Opening {
        token_hash: hash(secret.as_bytes()),
        user,
        level,
        seconds,
        remember,
    };
    writes.push(session::open(db, opening)?);
    db.commit(writes).await?;

    let mut response = reply(200, view(policy, Some(user), level, methods));
    attach(
        &mut response,
        req,
        &secret,
        (!pending && remember).then_some(FULL),
    )?;
    Ok(response)
}

pub(crate) async fn promote(
    db: &Db,
    req: &Request,
    user: &Identity,
) -> Result<Response> {
    let secret = random(32);
    let writes = session::promote(db, user, &hash(secret.as_bytes()), FULL)?;
    db.commit(writes.into()).await?;

    let mut response = reply(200, json!({"authenticated":true,"pendingMfa":false}));
    attach(&mut response, req, &secret, user.remember.then_some(FULL))?;
    Ok(response)
}
