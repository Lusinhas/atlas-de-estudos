use worker::{Env, event};

#[event(fetch)]
async fn fetch(
    request: worker::HttpRequest,
    env: Env,
    _: worker::Context,
) -> worker::Result<axum::response::Response> {
    let service = super::routing::service(env);

    Ok(tower::ServiceExt::oneshot(service, request).await?)
}

#[event(scheduled)]
async fn scheduled(_: worker::ScheduledEvent, env: Env, _: worker::ScheduleContext) {
    if let Err(error) = crate::features::editor::media::cleanup(&env).await {
        worker::console_error!("Asset cleanup: {error}");
    }
}
