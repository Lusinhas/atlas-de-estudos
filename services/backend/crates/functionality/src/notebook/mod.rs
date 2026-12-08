pub(crate) mod live;
mod public;
pub mod records;
mod sync;

pub(crate) use public::routes as public_routes;

use axum::Router;

pub fn routes() -> Router<worker::Env> {
    sync::routes().merge(live::routes())
}

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "../../../../tests/notebook/mod.rs"]
mod tests;
