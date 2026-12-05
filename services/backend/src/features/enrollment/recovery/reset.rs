use axum::{
    extract::{Request, State},
    response::Response,
};
use serde_json::{Value, json};
use worker::{D1PreparedStatement, Env};

use crate::{
    features::{
        account::signin::password, factors::recovery, student::policy::network_limit,
    },
    platform::store::Db,
    transport::{
        request::{field, json_body},
        response::{Result, reply},
    },
};

use super::state::{Method, Reset, neutral};

#[worker::send]
pub(super) async fn complete(State(env): State<Env>, req: Request) -> Result<Response> {
    super::require_delivery(&env)?;
    let origin = recovery::Origin::require(&req, &env)?;
    let db = Db::open(&env)?;
    network_limit(&db, req.headers(), "reset-complete").await?;

    let data = json_body(req, 32_768).await?;
    let reset = Reset::lookup(&db, &data).await?;
    let replacement = field(&data, "password", 512)?;
    password::validate(replacement)?;

    let mut writes = vec![reset.guard(&db)?];
    writes.extend(
        proof(&env, &db, &origin, &reset, &data)
            .await
            .map_err(neutral)?
            .into_iter()
            .flatten(),
    );

    let encoded = password::encode(replacement)?;
    writes.push(db.sql(
        "UPDATE student_users SET password_hash=? WHERE id=?",
        &[json!(encoded), json!(reset.student)],
    )?);
    db.commit(writes).await.map_err(neutral)?;

    Ok(reply(200, json!({"ok":true})))
}

async fn proof(
    env: &Env,
    db: &Db,
    origin: &recovery::Origin,
    reset: &Reset,
    data: &Value,
) -> Result<Option<[D1PreparedStatement; 2]>> {
    let verified = match reset.method {
        Method::Totp => {
            recovery::totp_proof(env, db, &reset.student, field(data, "code", 6)?)
                .await?
        }
        Method::Passkey => {
            recovery::passkey_proof(
                db,
                origin,
                &reset.digest,
                &reset.student,
                &data["credential"],
            )
            .await?
        }
        Method::None => return Ok(None),
    };

    Ok(Some(verified))
}
