use atlas_functionality::{library, routes};
use atlas_interface::routes::documentation;
use axum::Router;
use worker::Env;

pub fn router() -> Router<Env> {
    routes::catalog::bank()
        .merge(library::home::router())
        .merge(library::media::router())
        .merge(routes::catalog::practice())
        .merge(routes::catalog::study())
        .merge(routes::catalog::writing())
        .merge(library::sections::routes())
        .merge(routes::accounts::router())
        .merge(routes::editor::router())
        .merge(routes::notebook::routes())
        .merge(documentation::routes())
}
