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

use crate::{
    features::student::session::{self, Identity},
    platform::store::Db,
    transport::response::{Failure, Result},
};

pub(crate) fn routes() -> Router<Env> {
    Router::new()
        .route("/api/notebook", delete(erase::handle))
        .route("/api/notebook/changes", get(pull::changes).post(push::save))
}

pub(crate) async fn owner(db: &Db, req: &Request, env: &Env) -> Result<Identity> {
    session::identify(db, req, "full", env)
        .await
        .map_err(|error| if error.0 == 401 { required() } else { error })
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
