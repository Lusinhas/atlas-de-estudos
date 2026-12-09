use std::sync::Arc;

use atlas_infrastructure::services::{monitoring::Dependency, replica};
use atlas_interface::models::RequestId;
use tower::ServiceExt;
use worker::{Context, Env, web_sys};

use crate::routes::service;

pub async fn dispatch(
    request: web_sys::Request,
    env: Env,
    id: RequestId,
    context: Context,
) -> worker::Result<(web_sys::Response, Option<Dependency>)> {
    let mut request = worker::request_from_wasm(request)?;
    request.extensions_mut().insert(id);
    request.extensions_mut().insert(Arc::new(context));

    let method = request.method().clone();
    let headers = request.headers().clone();
    let env = replica::scope(&env, &method, &headers);
    let service = service(env.clone());
    let mut response = service.oneshot(request).await?;

    replica::remember(&env, &method, &headers, &mut response);

    let dependency = response.extensions().get::<Dependency>().copied();

    Ok((worker::response_to_wasm(response)?, dependency))
}
