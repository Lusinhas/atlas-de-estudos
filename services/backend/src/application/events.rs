use worker::{Env, event, web_sys};

use crate::platform::monitoring::{Incident, RequestId};

#[event(fetch)]
async fn fetch(
    request: web_sys::Request,
    env: Env,
    _: worker::Context,
) -> worker::Result<web_sys::Response> {
    let id = RequestId::generate();
    let response = dispatch(request, env.clone(), id.clone())
        .await
        .unwrap_or_else(|_| unavailable(&id));

    if let Some(incident) = Incident::api(response.status(), &id) {
        incident.emit(&env);
    }

    Ok(response)
}

async fn dispatch(
    request: web_sys::Request,
    env: Env,
    id: RequestId,
) -> worker::Result<web_sys::Response> {
    let mut request = worker::request_from_wasm(request)?;
    request.extensions_mut().insert(id);

    let service = super::routing::service(env);
    let response = tower::ServiceExt::oneshot(service, request).await?;

    worker::response_to_wasm(response)
}

fn unavailable(id: &RequestId) -> web_sys::Response {
    let response: web_sys::Response = worker::ResponseBuilder::new()
        .with_status(500)
        .fixed(b"INTERNAL SERVER ERROR".to_vec())
        .into();

    let _ = response.headers().set("x-request-id", id.as_str());

    response
}

#[event(scheduled)]
async fn scheduled(
    event: worker::ScheduledEvent,
    env: Env,
    _: worker::ScheduleContext,
) {
    let failed =
        if event.cron() == crate::features::account::signin::limits::CLEANUP_CRON {
            expire_login_counters(&env).await.is_err()
        } else {
            crate::features::editor::media::cleanup(&env).await.is_err()
        };

    if failed {
        Incident::maintenance().emit(&env);
    }
}

async fn expire_login_counters(env: &Env) -> crate::transport::response::Result<()> {
    let db = crate::platform::store::Db::open(env)?;

    crate::features::account::signin::limits::cleanup(&db).await
}
