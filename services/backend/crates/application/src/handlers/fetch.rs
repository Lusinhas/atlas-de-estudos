use atlas_infrastructure::services::monitoring::Incident;
use atlas_interface::models::RequestId;
use worker::{Context, Env, ResponseBuilder, event, web_sys};

use crate::services::dispatch;

#[event(fetch)]
async fn fetch(
    request: web_sys::Request,
    env: Env,
    context: Context,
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

fn unavailable(id: &RequestId) -> web_sys::Response {
    let response: web_sys::Response = ResponseBuilder::new()
        .with_status(500)
        .fixed(b"INTERNAL SERVER ERROR".to_vec())
        .into();

    let _ = response.headers().set("x-request-id", id.as_str());

    response
}
