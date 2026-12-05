use axum::{Router, routing::get};
use worker::{Env, send};

use crate::features::simulation;
use crate::platform::http::{Call, HttpResult, respond};

pub(super) fn router() -> Router<Env> {
    Router::new()
        .route("/simulations", get(draw).post(grade))
        .route("/simulations/{id}", get(read))
}

#[send]
async fn draw(call: Call) -> HttpResult {
    let db = call.env.d1("DB")?;
    let url = call.request.url()?;

    respond(simulation::draw(&db, url).await)
}

#[send]
async fn read(call: Call<1>) -> HttpResult {
    let [id] = call.params;
    let db = call.env.d1("DB")?;

    respond(simulation::read(&db, &id).await)
}

#[send]
async fn grade(call: Call) -> HttpResult {
    let db = call.env.d1("DB")?;

    respond(simulation::grade(&db, call.request).await)
}
