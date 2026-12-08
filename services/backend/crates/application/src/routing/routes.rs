use atlas_functionality::{accounts, catalog, library, routes};
use atlas_interface::documentation;
use axum::Router;
use worker::Env;

pub fn router() -> Router<Env> {
    catalog::bank::router()
        .merge(library::home::router())
        .merge(library::media::router())
        .merge(catalog::practice::router())
        .merge(catalog::study::router())
        .merge(catalog::writing::router())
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
