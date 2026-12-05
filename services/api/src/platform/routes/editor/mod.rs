use axum::Router;
use worker::Env;

mod inventory;
mod records;
mod session;
mod support;

pub(super) fn router() -> Router<Env> {
    session::router()
        .merge(records::router())
        .merge(inventory::router())
}
