use atlas_functionality::{accounts, library, routes};
use atlas_interface::documentation;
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
        .merge(accounts::site::routes())
        .merge(accounts::account::routes())
        .merge(accounts::student::routes())
        .merge(accounts::enrollment::routes())
        .merge(accounts::factors::routes())
        .merge(routes::editor::router())
        .merge(routes::notebook::routes())
        .merge(documentation::routes())
}
