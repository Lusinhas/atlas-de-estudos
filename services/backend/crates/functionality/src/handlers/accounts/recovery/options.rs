use axum::{
    extract::{Request, State},
    response::Response,
};
use serde_json::json;
use worker::Env;

use crate::services::accounts::{policy::network_limit, recovery};
use atlas_infrastructure::queries::Db;
use atlas_interface::{
    models::{Result, reply},
    services::json_body,
};

use crate::services::accounts::enrollment::recovery::require_delivery;
use crate::services::accounts::enrollment::state::{Method, Reset, neutral};

#[worker::send]
pub(crate) async fn show(State(env): State<Env>, req: Request) -> Result<Response> {
    require_delivery(&env)?;
    let origin = recovery::Origin::require(&req, &env)?;
    let db = Db::open(&env)?;
    let limiter = network_limit(&db, req.headers(), "reset-options").await?;

    limiter.settle(describe(&db, &origin, req).await).await
}

async fn describe(
    db: &Db,
    origin: &recovery::Origin,
    req: Request,
) -> Result<Response> {
    let data = json_body(req, 4096).await?;
    let reset = Reset::lookup(db, &data).await?;

    let result = match reset.method {
        Method::None => json!({"method":"none"}),
        Method::Totp => json!({"method":"totp"}),
        Method::Passkey => {
            let options = recovery::options(db, origin, &reset.digest, &reset.student)
                .await
                .map_err(neutral)?;

            json!({"method":"passkey","publicKey":options})
        }
    };

    Ok(reply(200, result))
}
