use axum::{
    extract::{Request, State},
    response::Response,
};
use worker::Env;

use crate::models::notebook::Peer;
use crate::services::accounts::{access::origin, session::Identity};
use crate::services::notebook::{
    live::{client, internal, room, tag},
    sync::{account, claim, confirm},
};
use atlas_infrastructure::queries::Db;
use atlas_interface::{
    models::{Failure, Result},
    services::{header, queries},
};
use time::{OffsetDateTime, format_description::well_known::Rfc3339};

#[worker::send]
pub(crate) async fn connect(State(env): State<Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    let student = account(&db, &req, &env).await?;

    admit(&req, &env, &student)?;
    let peer = Peer {
        client: client(req.uri())?.unwrap_or_default(),
        session: tag(&student.token_hash),
        expires: expiry(&student.expires_at)?,
    };

    let request = internal("connect", None, Some(&peer))?;
    let response = room(&env, &student.id)?.fetch_with_request(request).await?;

    Ok(response.into())
}

fn admit(req: &Request, env: &Env, student: &Identity) -> Result<()> {
    if !header(req.headers(), "upgrade").eq_ignore_ascii_case("websocket") {
        return Err(Failure(
            426,
            "UPGRADE_REQUIRED",
            "Abra esta conexão como WebSocket.",
        ));
    }

    origin::require(req, env)?;
    claim(req, student)?;
    let expected = queries(req.uri(), "student");

    confirm(expected.iter().map(String::as_bytes), &student.id)
}

fn expiry(expires_at: &str) -> Result<u64> {
    let format = Rfc3339;
    let moment =
        OffsetDateTime::parse(expires_at, &format).map_err(|_| Failure::input())?;

    u64::try_from(moment.unix_timestamp_nanos() / 1_000_000)
        .map_err(|_| Failure::input())
}
