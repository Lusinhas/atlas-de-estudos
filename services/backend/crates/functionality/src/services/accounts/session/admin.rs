use crate::queries::accounts::account::issue;
use atlas_infrastructure::queries::Db;
use atlas_infrastructure::services::crypto::{hash, random};
use atlas_interface::models::{Failure, Result, reply};
use atlas_interface::services::{Cookie, attach};
use axum::{extract::Request, response::Response};

use crate::services::accounts::access::Identity as Editor;
use serde_json::{Value, json};

pub async fn issue(
    db: &Db,
    req: &Request,
    user: &Value,
    rotation: Option<(Editor, String)>,
    access_override: Option<bool>,
) -> Result<Response> {
    let session = random(32);
    let csrf = random(32);
    let id = &user["id"];
    let mut writes = vec![issue::eligible(db, user, access_override)?];

    let login = rotation.is_none();
    if let Some((identity, password_hash)) = rotation {
        let account = id.as_str().ok_or_else(Failure::denied)?;
        writes.push(identity.audit(db, "change_password", "admin_users", account)?);
        writes.extend(issue::rotate(db, id, &password_hash)?);
    }

    let expiry = issue::expiry(db).await?;
    let opening = issue::Opening {
        id,
        session: hash(session.as_bytes()),
        csrf: hash(csrf.as_bytes()),
        expiry: &expiry,
    };
    writes.extend(issue::open(db, opening)?);
    if login {
        writes.push(issue::login(db, id)?);
    }

    db.commit(writes).await?;

    let mut res = reply(
        200,
        json!({
            "admin": { "id": id, "username": user["username"] },
            "csrfToken": csrf,
            "expiresAt": expiry
        }),
    );
    cookies(&mut res, req, &session, &csrf, 28800)?;

    Ok(res)
}

pub fn cookies(
    res: &mut Response,
    req: &Request,
    session: &str,
    csrf: &str,
    age: u32,
) -> Result<()> {
    for (name, value, script) in [
        ("atlas_admin_session", session, false),
        ("atlas_admin_csrf", csrf, true),
    ] {
        let cookie = Cookie {
            name,
            value,
            age: Some(age),
            site: "Strict",
            script,
        };

        attach(res, req.headers(), cookie)?;
    }

    Ok(())
}
