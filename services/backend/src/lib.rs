use tower::ServiceExt;
use worker::{Env, event};

pub mod features;
pub mod platform;

#[event(fetch)]
async fn fetch(
    request: worker::HttpRequest,
    env: Env,
    _: worker::Context,
) -> worker::Result<axum::response::Response> {
    let router = features::router()
        .fallback(platform::http::missing)
        .layer(axum::middleware::from_fn(platform::http::finish))
        .with_state(env);

    Ok(router.oneshot(request).await.unwrap())
}

#[event(scheduled)]
async fn scheduled(_: worker::ScheduledEvent, env: Env, _: worker::ScheduleContext) {
    if let Err(error) = features::editor::media::cleanup(&env).await {
        worker::console_error!("Asset cleanup: {error}");
    }
}

#[cfg(test)]
#[path = "../tests/editorial/mod.rs"]
mod editorial_tests;
