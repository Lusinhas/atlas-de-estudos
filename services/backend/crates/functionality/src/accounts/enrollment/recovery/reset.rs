use axum::{
    extract::{Request, State},
    response::Response,
};
use serde_json::{Value, json};
use worker::{D1PreparedStatement, Env};

use crate::accounts::{
    account::password, factors::recovery, student::policy::network_limit,
};
use crate::services::notebook::live;
use atlas_infrastructure::data::store::Db;
use atlas_interface::{
    request::{field, json_body},
    response::{Result, reply},
};

use super::state::{Method, Reset, neutral};

#[worker::send]
pub(super) async fn complete(State(env): State<Env>, req: Request) -> Result<Response> {
    super::require_delivery(&env)?;
    let origin = recovery::Origin::require(&req, &env)?;
    let db = Db::open(&env)?;
    let limiter = network_limit(&db, req.headers(), "reset-complete").await?;

    limiter.settle(finish(&env, &db, &origin, req).await).await
}

async fn finish(
    env: &Env,
    db: &Db,
    origin: &recovery::Origin,
    req: Request,
) -> Result<Response> {
    let data = json_body(req, 32_768).await?;
    let reset = Reset::lookup(db, &data).await?;
    let replacement = password::Replacement::read(&data, "password", &reset.email)?;

    let mut writes = vec![reset.guard(db)?];
    writes.extend(
        proof(env, db, origin, &reset, &data)
            .await
            .map_err(neutral)?
            .into_iter()
            .flatten(),
    );

    let encoded = replacement.encode()?;
    writes.push(db.sql(
        "UPDATE student_users SET password_hash=? WHERE id=?",
        &[json!(encoded), json!(reset.student)],
    )?);
    db.commit(writes).await.map_err(neutral)?;
    live::revoke(env, &reset.student, None).await;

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
