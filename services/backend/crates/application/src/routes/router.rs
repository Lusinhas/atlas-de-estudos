use atlas_functionality::routes::{accounts, catalog, editor, notebook};
use atlas_interface::routes::documentation;
use axum::Router;
use worker::Env;

pub fn router() -> Router<Env> {
    catalog::bank()
        .merge(catalog::library())
        .merge(catalog::media())
        .merge(catalog::practice())
        .merge(catalog::study())
        .merge(catalog::writing())
        .merge(catalog::sections())
        .merge(accounts::router())
        .merge(editor::router())
        .merge(notebook::routes())
        .merge(documentation::routes())
}
