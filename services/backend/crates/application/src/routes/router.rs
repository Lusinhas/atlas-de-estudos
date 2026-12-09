use atlas_functionality::routes;
use atlas_interface::routes::documentation;
use axum::Router;
use worker::Env;

pub fn router() -> Router<Env> {
    routes::catalog::bank()
        .merge(routes::catalog::library())
        .merge(routes::catalog::media())
        .merge(routes::catalog::practice())
        .merge(routes::catalog::study())
        .merge(routes::catalog::writing())
        .merge(routes::catalog::sections())
        .merge(routes::accounts::router())
        .merge(routes::editor::router())
        .merge(routes::notebook::routes())
        .merge(documentation::routes())
}
