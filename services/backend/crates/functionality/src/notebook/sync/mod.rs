mod erase;
pub(super) mod pull;
pub(super) mod push;

use axum::{
    Router,
    extract::Request,
    http::HeaderValue,
    response::Response,
    routing::{delete, get},
};
use worker::Env;

use crate::accounts::student::session::{self, Identity};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

const CLAIM: &str = "x-atlas-student";

pub(crate) fn routes() -> Router<Env> {
    Router::new()
        .route("/api/notebook", delete(erase::handle))
        .route("/api/notebook/changes", get(pull::changes).post(push::save))
}

pub(crate) async fn owner(db: &Db, req: &Request, env: &Env) -> Result<Identity> {
    let student = account(db, req, env).await?;

    claim(req, &student)?;

    Ok(student)
}

pub(crate) async fn account(db: &Db, req: &Request, env: &Env) -> Result<Identity> {
    session::identify(db, req, "full", env)
        .await
        .map_err(|error| if error.0 == 401 { required() } else { error })
}

pub(crate) fn claim(req: &Request, student: &Identity) -> Result<()> {
    let values = req
        .headers()
        .get_all(CLAIM)
        .iter()
        .map(HeaderValue::as_bytes);

    confirm(values, &student.id)
}

pub(crate) fn confirm<'a>(
    claims: impl IntoIterator<Item = &'a [u8]>,
    student: &str,
) -> Result<()> {
    if claims.into_iter().all(|claim| claim == student.as_bytes()) {
        return Ok(());
    }

    Err(Failure(
        409,
        "OWNER_MISMATCH",
        "Esta aba usa o caderno de outra conta. Recarregue a página para continuar.",
    ))
}

pub(crate) fn private(mut response: Response) -> Response {
    let headers = response.headers_mut();

    headers.insert(
        "cache-control",
        HeaderValue::from_static("private, no-store"),
    );
    headers.append("vary", HeaderValue::from_static("Cookie"));

    response
}

fn required() -> Failure {
    Failure(
        401,
        "SESSION_REQUIRED",
        "Entre na sua conta para usar o caderno.",
    )
}
