use std::sync::Arc;

use worker::{Env, event, web_sys};

use crate::platform::{
    monitoring::{Dependency, Incident, RequestId},
    replica,
};

#[event(fetch)]
async fn fetch(
    request: web_sys::Request,
    env: Env,
    context: worker::Context,
) -> worker::Result<web_sys::Response> {
    let id = RequestId::generate();
    let (response, dependency) = dispatch(request, env.clone(), id.clone(), context)
        .await
        .unwrap_or_else(|_| (unavailable(&id), None));

    let incident = match dependency {
        Some(dependency) => Some(Incident::health(dependency, &id)),
        None => Incident::api(response.status(), &id),
    };

    if let Some(incident) = incident {
        incident.emit(&env);
    }

    Ok(response)
}

async fn dispatch(
    request: web_sys::Request,
    env: Env,
    id: RequestId,
    context: worker::Context,
) -> worker::Result<(web_sys::Response, Option<Dependency>)> {
    let mut request = worker::request_from_wasm(request)?;
    request.extensions_mut().insert(id);
    request.extensions_mut().insert(Arc::new(context));

    let method = request.method().clone();
    let headers = request.headers().clone();
    let env = replica::scope(&env, &method, &headers);
    let service = super::routing::service(env.clone());
    let mut response = tower::ServiceExt::oneshot(service, request).await?;

    replica::remember(&env, &method, &headers, &mut response);

    let dependency = response.extensions().get::<Dependency>().copied();

    Ok((worker::response_to_wasm(response)?, dependency))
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
    let failed = if event.cron() == crate::features::account::limits::CLEANUP_CRON {
        expire_accounts(&env).await.is_err()
    } else {
        let media = crate::features::editor::media::cleanup(&env).await;
        let icons = crate::features::site::sweep(&env).await;

        media.is_err() || icons.is_err()
    };

    if failed {
        Incident::maintenance().emit(&env);
    }
}

async fn expire_accounts(env: &Env) -> crate::transport::response::Result<()> {
    let db = crate::platform::store::Db::open(env)?;

    let counters = crate::features::account::limits::cleanup(&db).await;
    let enrollment = crate::features::enrollment::cleanup(&db).await;
    let now = worker::Date::now().as_millis();
    let notebook = crate::features::notebook::records::purge(&db, now).await;

    counters.and(enrollment).and(notebook)
}
