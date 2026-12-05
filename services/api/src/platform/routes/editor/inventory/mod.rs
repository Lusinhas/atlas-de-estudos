use axum::Router;
use worker::Env;

mod assets;
mod transfer;

pub(super) fn router() -> Router<Env> {
    transfer::router().nest("/assets", assets::router())
}
