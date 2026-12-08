use std::sync::Arc;

use axum::Extension;
use axum::extract::{Path, Request, State};
use axum::response::Response;
use serde_json::json;
use worker::{Context, Env};

use crate::features::account::{authorize_admin, password};
use crate::features::notebook;
use crate::features::student::policy::{
    access_required_override, effective_settings, email, email_verification_override,
};
use crate::platform::{crypto::random, store::Db};
use crate::transport::request::{identifier, json_body};
use crate::transport::response::{Result, reply};

use super::super::delivery;
use super::{read::get, roles};

#[worker::send]
pub(super) async fn create(
    State(env): State<Env>,
    context: Option<Extension<Arc<Context>>>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize_admin(&db, &req, &env).await?;
    let ready = delivery::readiness(&env, &effective_settings(&db, &env).await?)?;
    let verification = email_verification_override(&env);
    let data = json_body(req, 4096).await?;
    let address = email(&data)?;
    let role = roles::create(&data)?;
    let password =
        password::Replacement::read(&data, "password", &address)?.encode()?;
    let id = random(16);

    let result = db
        .commit(vec![
        db.guard(
            "SELECT 1 FROM student_settings WHERE id=1
             AND (coalesce(?2,email_verification_required)=0 OR ?1=1)",
            &[json!(ready), json!(verification)],
        )?,
        admin.audit(&db, "create", "student_users", &id)?,
        db.sql(
            "INSERT INTO student_users(id,email,password_hash,role) VALUES(?,?,?,?)",
            &[json!(id), json!(address), json!(password), json!(role)],
        )?,
    ])
        .await;

    if result.as_ref().is_err_and(|failure| failure.0 == 409) && !ready {
        delivery::readiness(&env, &effective_settings(&db, &env).await?)?;
    }
    result?;

    let result = get(&db, &id).await?;
    delivery::queue(
        context.map(|Extension(value)| value),
        env,
        address,
        Some(id),
        false,
    );

    Ok(reply(201, result))
}

#[worker::send]
pub(super) async fn toggle(
    State(env): State<Env>,
    Path(id): Path<String>,
    req: Request,
) -> Result<Response> {
    let db = Db::open(&env)?;
    let admin = authorize_admin(&db, &req, &env).await?;
    identifier(&id)?;
    let data = json_body(req, 4096).await?;
    let [disabled, role] = roles::patch(&data)?;
    get(&db, &id).await?;

    let args = [json!(id), disabled, role];
    let mut writes = vec![admin.audit(&db, "update", "student_users", &id)?];
    let access = access_required_override(&env);
    let verification = email_verification_override(&env);
    if access == Some(true) || verification == Some(true) {
        writes.push(roles::keep_verified_admin(
            &db,
            &args,
            access,
            verification,
        )?);
    }

    writes.push(db.sql(
        "UPDATE student_users
         SET disabled=coalesce(?2,disabled),role=coalesce(?3,role) WHERE id=?1",
        &args,
    )?);
    db.commit(writes).await?;

    if args[1] == true || !args[2].is_null() {
        notebook::live::revoke(&env, &id, None).await;
    }

    Ok(reply(200, get(&db, &id).await?))
}
