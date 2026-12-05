mod features;
mod platform;

use axum::body::Body;
use axum::response::Response;
use tower::ServiceExt;
use worker::{Context, Env, HttpRequest, Result, event};

#[event(fetch)]
pub async fn fetch(request: HttpRequest, env: Env, _ctx: Context) -> Result<Response> {
    Ok(platform::http::router(env)
        .oneshot(request.map(Body::new))
        .await?)
}

#[event(scheduled)]
pub async fn scheduled(
    _event: worker::ScheduledEvent,
    env: Env,
    _ctx: worker::ScheduleContext,
) {
    if let Err(error) = features::media::reconcile(&env).await {
        worker::console_error!("Atlas acervo: {}", error);
    }
}

#[cfg(test)]
#[path = "../tests/mod.rs"]
mod tests;
