use serde_json::{Value, json};
use worker::D1PreparedStatement;

use atlas_infrastructure::{queries::Db, services::crypto::hash};
use atlas_interface::{
    models::{Failure, Result},
    services::field,
};

use crate::queries::accounts::enrollment::token::valid_token;

const ACTIVE: &str = "FROM student_password_resets r
    JOIN student_users u ON u.id=r.student_id AND u.disabled=0
    WHERE r.token_hash=?1 AND r.expires_at>unixepoch()";
const TOTP: &str = "EXISTS(SELECT 1 FROM student_totp WHERE student_id=u.id)";
const PASSKEY: &str = "EXISTS(SELECT 1 FROM student_passkeys WHERE student_id=u.id)";

#[derive(Clone, Copy)]
pub(crate) enum Method {
    None,
    Totp,
    Passkey,
}

pub(crate) struct Reset {
    pub digest: String,
    pub student: String,
    pub email: String,
    pub method: Method,
}

impl Reset {
    pub async fn lookup(db: &Db, data: &Value) -> Result<Self> {
        let token = field(data, "token", 64).map_err(neutral)?;
        if !valid_token(token) {
            return Err(invalid());
        }

        let digest = hash(token.as_bytes());
        let query =
            format!("SELECT u.id,u.email,{TOTP} AS totp,{PASSKEY} AS passkey {ACTIVE}");
        let row = db
            .one(&query, &[json!(digest)])
            .await?
            .ok_or_else(invalid)?;
        let student = row["id"].as_str().ok_or_else(invalid)?.to_owned();
        let email = row["email"].as_str().ok_or_else(invalid)?.to_owned();
        let method = match (row["totp"] == 1, row["passkey"] == 1) {
            (true, _) => Method::Totp,
            (false, true) => Method::Passkey,
            _ => Method::None,
        };

        Ok(Self {
            digest,
            student,
            email,
            method,
        })
    }

    pub fn guard(&self, db: &Db) -> Result<D1PreparedStatement> {
        let factor = match self.method {
            Method::Totp => TOTP.to_owned(),
            Method::Passkey => format!("NOT {TOTP} AND {PASSKEY}"),
            Method::None => format!("NOT {TOTP} AND NOT {PASSKEY}"),
        };
        let query = format!("SELECT 1 {ACTIVE} AND u.id=?2 AND {factor}");

        db.guard(&query, &[json!(self.digest), json!(self.student)])
    }
}

pub(crate) fn invalid() -> Failure {
    Failure(
        400,
        "RESET_INVALID",
        "Não foi possível confirmar a recuperação da senha.",
    )
}

pub(crate) fn neutral(failure: Failure) -> Failure {
    match failure.0 {
        400 | 401 | 409 => invalid(),
        _ => failure,
    }
}
