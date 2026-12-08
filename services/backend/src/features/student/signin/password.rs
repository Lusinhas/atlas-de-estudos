use axum::{
    body::Body,
    extract::{Request, State},
    response::Response,
};
use serde_json::json;
use worker::{D1PreparedStatement, Env};

use crate::{
    features::{
        account::{
            access::{Identity as Editor, origin},
            password,
        },
        notebook,
        student::{policy, session},
    },
    platform::{
        crypto::{hash, random},
        store::Db,
    },
    transport::{
        request::{field, json_body},
        response::{Failure, Result, reply},
    },
};

#[worker::send]
pub(in crate::features::student) async fn change(
    State(env): State<Env>,
    req: Request,
) -> Result<Response> {
    origin::require(&req, &env)?;
    let db = Db::open(&env)?;

    rotate(&db, req, None, &env).await
}

pub(crate) async fn rotate(
    db: &Db,
    req: Request,
    editor: Option<Editor>,
    env: &Env,
) -> Result<Response> {
    let user = session::identify(db, &req, "full", env).await?;
    let (parts, body) = req.into_parts();
    let data = json_body(Request::new(body), 4096).await?;
    let current = field(&data, "currentPassword", password::MAX_BYTES)?;
    let limiter = policy::limit(db, &parts.headers, "password", &user.email).await?;

    let row = limiter.settle(confirm(db, &user, current).await).await?;
    let old = row["password_hash"].as_str().ok_or_else(Failure::denied)?;

    let encoded =
        password::Replacement::read(&data, "newPassword", &user.email)?.encode()?;
    let mut writes = replacement(db, &user, old, encoded, editor.as_ref())?;
    let (body, secret, age) = if let Some(mut editor) = editor {
        let secret = random(32);
        let token_hash = hash(secret.as_bytes());
        writes.push(db.sql(
            "INSERT INTO student_sessions
                (token_hash,student_id,level,expires_at,remember_me,mfa_verified_at)
             VALUES(?1,?2,'full',unixepoch(?3),?4,?5)",
            &[
                json!(token_hash),
                json!(user.id),
                json!(user.expires_at),
                row["remember_me"].clone(),
                row["mfa_verified_at"].clone(),
            ],
        )?);
        editor.replace_student_session(token_hash);
        let age = serde_json::from_value(row["cookie_age"].clone())
            .map_err(|_| Failure::denied())?;
        (editor.public(), secret, age)
    } else {
        (json!({"ok":true}), String::new(), Some(0))
    };
    db.commit(writes).await?;
    notebook::live::revoke(env, &user.id, None).await;

    let mut response = reply(200, body);
    session::attach(
        &mut response,
        &Request::from_parts(parts, Body::empty()),
        &secret,
        age,
    )?;

    Ok(response)
}

async fn confirm(
    db: &Db,
    user: &session::Identity,
    current: &str,
) -> Result<serde_json::Value> {
    let row = db
        .one(
            "SELECT u.password_hash,s.mfa_verified_at,s.remember_me,
                CASE WHEN s.remember_me=1 THEN s.expires_at-unixepoch() END AS cookie_age
             FROM student_users u JOIN student_sessions s ON s.student_id=u.id
             WHERE u.id=? AND s.token_hash=? AND s.expires_at>unixepoch()",
            &[json!(user.id), json!(user.token_hash)],
        )
        .await?
        .ok_or_else(Failure::denied)?;

    if !password::verify(current, row["password_hash"].as_str().unwrap_or_default()) {
        return Err(Failure::denied());
    }

    Ok(row)
}

fn replacement(
    db: &Db,
    user: &session::Identity,
    old: &str,
    encoded: String,
    editor: Option<&Editor>,
) -> Result<Vec<D1PreparedStatement>> {
    let guard = db.guard(
        "SELECT 1 FROM student_sessions s
         JOIN student_users u ON u.id=s.student_id JOIN student_settings p ON p.id=1
         WHERE s.token_hash=? AND u.id=? AND u.password_hash=? AND u.disabled=0
         AND s.level='full' AND s.expires_at>unixepoch()
         AND (u.email_verified=1 OR coalesce(?4,p.email_verification_required)=0)",
        &[
            json!(user.token_hash),
            json!(user.id),
            json!(old),
            json!(user.email_override),
        ],
    )?;
    let owner = json!(user.id);
    let change = db.sql(
        "UPDATE student_users SET password_hash=? WHERE id=?",
        &[json!(encoded), owner.clone()],
    )?;
    let revoke = db.sql("DELETE FROM student_sessions WHERE student_id=?", &[owner])?;

    let mut writes = vec![guard];
    if let Some(editor) = editor {
        writes.push(editor.audit(db, "change_password", "student_users", &user.id)?);
    }
    writes.extend([change, revoke]);
    Ok(writes)
}
