use axum::Router;
use worker::Env;

use crate::{features, transport};

pub(super) fn service(env: Env) -> Router {
    router()
        .fallback(transport::missing)
        .layer(axum::middleware::from_fn(transport::finish))
        .with_state(env)
}

pub fn router() -> Router<Env> {
    features::bank::router()
        .merge(features::library::router())
        .merge(features::media::router())
        .merge(features::practice::router())
        .merge(features::study::router())
        .merge(features::writing::router())
        .merge(features::account::routes())
        .merge(features::editor::routes())
        .merge(features::archive::routes())
        .merge(features::vault::routes())
        .merge(transport::documentation::routes())
}
