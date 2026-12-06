mod condition;
use axum::Router;
mod assets;
pub mod range;
mod serve;

pub use assets::collect;

pub fn router() -> Router<worker::Env> {
    Router::new().route("/api/assets/{*key}", axum::routing::get(serve::read))
}
