pub(crate) mod pull;
mod push;
pub(crate) mod record;
mod write;

pub fn routes() -> axum::Router<worker::Env> {
    axum::Router::new()
        .route("/api/sync/push", axum::routing::post(push::handle))
        .route("/api/sync/pull", axum::routing::get(pull::handle))
}
