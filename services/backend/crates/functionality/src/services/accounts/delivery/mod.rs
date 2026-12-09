mod email;
mod settings;

use std::sync::Arc;

use serde_json::Value;
use worker::{Context, Env};

use crate::queries::accounts::enrollment::token;
use crate::{
    queries::accounts::site::record::short_name,
    services::accounts::policy::email_verification_override,
};
use atlas_interface::response::Result;

use atlas_infrastructure::data::store::Db;

pub(crate) use email::{configured, sender};

pub(crate) fn readiness(env: &Env, policy: &Value) -> Result<bool> {
    let ready = configured(env);
    if policy["emailVerificationRequired"] == true {
        ready?;
        return Ok(true);
    }

    Ok(ready.is_ok())
}

pub(crate) fn queue(
    context: Option<Arc<Context>>,
    env: Env,
    address: String,
    created: Option<String>,
    resend: bool,
) {
    if let Some(context) = context {
        context.wait_until(async move {
            let _ = send(&env, &address, created, resend).await;
        });
    }
}

async fn send(
    env: &Env,
    address: &str,
    created: Option<String>,
    resend: bool,
) -> Result<()> {
    let sender = email::sender(env)?;
    let db = Db::open(env)?;
    let site = short_name(&db).await;

    let id = if resend {
        token::pending(&db, address).await?
    } else {
        created
    };

    if let Some(id) = id
        && let Some((plain, digest)) =
            token::issue(&db, &id, address, email_verification_override(env)).await?
        && sender.deliver(address, &plain, &site).await.is_err()
    {
        token::discard(&db, digest).await?;
    }

    Ok(())
}
