use axum::{Router, middleware::from_fn_with_state};
use worker::Env;

use crate::{features, transport};

pub(super) fn service(env: Env) -> Router {
    router()
        .fallback(transport::missing)
        .layer(from_fn_with_state(env.clone(), features::sections::guard))
        .layer(from_fn_with_state(
            env.clone(),
            features::student::policy::gate,
        ))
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
        .merge(features::sections::routes())
        .merge(features::site::routes())
        .merge(features::account::routes())
        .merge(features::student::routes())
        .merge(features::enrollment::routes())
        .merge(features::factors::routes())
        .merge(features::editor::routes())
        .merge(features::archive::routes())
        .merge(features::notebook::routes())
        .merge(transport::documentation::routes())
}
