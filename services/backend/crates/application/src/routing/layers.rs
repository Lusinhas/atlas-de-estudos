use atlas_functionality::{handlers::accounts::policy::gate, library::sections};
use atlas_interface::response::{finish, missing};
use axum::{
    Router,
    middleware::{from_fn, from_fn_with_state},
};
use worker::Env;

use super::routes::router;

pub fn service(env: Env) -> Router {
    router()
        .fallback(missing)
        .layer(from_fn_with_state(env.clone(), sections::guard))
        .layer(from_fn_with_state(env.clone(), gate::gate))
        .layer(from_fn(finish))
        .with_state(env)
}
