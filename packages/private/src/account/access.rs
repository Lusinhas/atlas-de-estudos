use crate::platform::{Db, Failure, Result, equal, hash, header};
use axum::extract::Request;
use serde_json::{Value, json};

pub struct Identity {
    pub id: Value,
    pub session: String,
    username: Value,
    expires: Value,
    csrf: String,
}

impl Identity {
    pub fn public(&self) -> Value {
        json!({"admin":{"id":self.id,"username":self.username},
            "expiresAt":self.expires,"csrfToken":self.csrf})
    }

    pub fn audit(
        &self,
        db: &Db,
        action: &str,
        resource: &str,
        id: &str,
    ) -> Result<worker::D1PreparedStatement> {
        db.sql(
            "INSERT INTO admin_audit_log
            (id,admin_id,action,resource_type,resource_id,metadata,created_at)
            VALUES (lower(hex(randomblob(16))),?1,CASE WHEN EXISTS (
            SELECT 1 FROM admin_sessions s JOIN admin_users u ON s.admin_id=u.id
            WHERE s.id=?5 AND u.id=?1 AND u.disabled=0 AND s.revoked_at IS NULL
            AND julianday(s.expires_at)>julianday('now')) THEN ?2 ELSE NULL END,
            ?3,?4,'{}',strftime('%Y-%m-%dT%H:%M:%fZ','now'))",
            &[
                self.id.clone(),
                json!(action),
                json!(resource),
                json!(id),
                json!(self.session),
            ],
        )
    }
}

pub async fn authorize(db: &Db, req: &Request) -> Result<Identity> {
    let token = cookie(req, "atlas_admin_session");
    if token.is_empty() {
        return Err(Failure::denied());
    }
    let row = db
        .one(
            "SELECT s.id,s.admin_id,s.expires_at,s.csrf_hash,u.username
        FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id
        WHERE token_hash=? AND u.disabled=0 AND s.revoked_at IS NULL
        AND julianday(s.expires_at)>julianday('now')",
            &[json!(hash(token.as_bytes()))],
        )
        .await?
        .ok_or_else(Failure::denied)?;
    let csrf = cookie(req, "atlas_admin_csrf");
    let digest = row["csrf_hash"].as_str().unwrap_or("");
    let valid = equal(&hash(csrf.as_bytes()), digest);
    if req.method() != "GET" && req.method() != "HEAD" {
        origin(req)?;
        if !equal(
            &hash(header(req.headers(), "x-csrf-token").as_bytes()),
            digest,
        ) {
            return Err(Failure(
                403,
                "CSRF_INVALID",
                "O token de segurança é inválido.",
            ));
        }
    }
    Ok(Identity {
        id: row["admin_id"].clone(),
        session: row["id"].as_str().unwrap().into(),
        username: row["username"].clone(),
        expires: row["expires_at"].clone(),
        csrf: if valid {
            csrf.to_owned()
        } else {
            String::new()
        },
    })
}

pub fn origin(req: &Request) -> Result<()> {
    let actual = header(req.headers(), "origin");
    let host = req
        .uri()
        .authority()
        .map(|a| a.as_str())
        .unwrap_or_else(|| header(req.headers(), "host"));
    let scheme = req.uri().scheme_str().unwrap_or_else(|| {
        if host.starts_with("127.0.0.1:") || host.starts_with("localhost:") {
            "http"
        } else {
            "https"
        }
    });
    if host.is_empty() || actual != format!("{scheme}://{host}") {
        return Err(Failure(
            403,
            "ORIGIN_INVALID",
            "A origem da solicitação é inválida.",
        ));
    }
    Ok(())
}

fn cookie<'a>(req: &'a Request, name: &str) -> &'a str {
    header(req.headers(), "cookie")
        .split(';')
        .filter_map(|part| part.trim().split_once('='))
        .find(|(k, _)| *k == name)
        .map(|(_, v)| v)
        .unwrap_or("")
}
