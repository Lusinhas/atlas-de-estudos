use std::sync::Arc;

use axum::Extension;
use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::json;
use worker::{Context, Env};

use crate::services::accounts::policy::{
    effective_settings, email, email_verification_override, limit,
    registration_override,
};
use crate::services::accounts::{access::origin, password};
use atlas_infrastructure::queries::Db;
use atlas_infrastructure::services::crypto::random;
use atlas_interface::models::{Failure, Result, reply};
use atlas_interface::services::json_body;

use crate::services::accounts::delivery;

#[worker::send]
pub(crate) async fn register(
    State(env): State<Env>,
    context: Option<Extension<Arc<Context>>>,
    req: Request,
) -> Result<Response> {
    origin::require(&req, &env)?;
    let db = Db::open(&env)?;

    let policy = effective_settings(&db, &env).await?;
    let registration = registration_override(&env);
    let verification = email_verification_override(&env);
    if policy["registrationOpen"] != true {
        return Err(Failure(
            403,
            "REGISTRATION_CLOSED",
            "O cadastro está fechado.",
        ));
    }

    let ready = delivery::readiness(&env, &policy)?;
    let headers = req.headers().clone();
    let data = json_body(req, 4096).await?;
    if data.get("role").is_some() {
        return Err(Failure::input());
    }

    let address = email(&data)?;
    limit(&db, &headers, "register", &address)
        .await?
        .record()
        .await?;

    let password =
        password::Replacement::read(&data, "password", &address)?.encode()?;
    let id = random(16);
    let created = db
        .one(
            "INSERT INTO student_users(id,email,password_hash,role)
        SELECT ?1,?2,?3,'student' FROM student_settings
         WHERE id=1 AND coalesce(?5,registration_open)=1
           AND (coalesce(?6,email_verification_required)=0 OR ?4=1)
         ON CONFLICT(email) DO NOTHING RETURNING id",
            &[
                json!(id),
                json!(address),
                json!(password),
                json!(ready),
                json!(registration),
                json!(verification),
            ],
        )
        .await?;

    if created.is_none() && !ready {
        delivery::readiness(&env, &effective_settings(&db, &env).await?)?;
    }

    delivery::queue(
        context.map(|Extension(value)| value),
        env,
        address,
        created.map(|_| id),
        false,
    );

    Ok(reply(202, json!({"ok":true})))
}
