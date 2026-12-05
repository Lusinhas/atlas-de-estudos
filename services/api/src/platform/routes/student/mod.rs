use axum::Router;
use worker::Env;

mod media;
mod simulation;
mod sync;
mod vault;

pub(super) fn router() -> Router<Env> {
    vault::router()
        .merge(sync::router())
        .merge(simulation::router())
        .merge(media::router())
}
