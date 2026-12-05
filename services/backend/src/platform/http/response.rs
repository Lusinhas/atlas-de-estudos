use axum::{
    body::Body,
    http::StatusCode,
    response::{IntoResponse, Response as AxumResponse},
};
use serde_json::json;
use worker::{Error, HttpResponse, Response, Result};

pub(crate) type HttpResult = std::result::Result<AxumResponse, WorkerFailure>;

pub(crate) struct WorkerFailure(Error);

impl From<Error> for WorkerFailure {
    fn from(error: Error) -> Self {
        Self(error)
    }
}

impl IntoResponse for WorkerFailure {
    fn into_response(self) -> AxumResponse {
        worker::console_error!("Atlas API: {}", self.0);
        problem(500, "INTERNAL", "Não foi possível concluir a operação.")
            .and_then(HttpResponse::try_from)
            .map(|response| response.map(Body::new))
            .unwrap_or_else(|_| StatusCode::INTERNAL_SERVER_ERROR.into_response())
    }
}

pub(crate) fn respond(result: Result<Response>) -> HttpResult {
    Ok(HttpResponse::try_from(result?)?.map(Body::new))
}

pub(crate) fn reply(result: Result<Response>) -> AxumResponse {
    respond(result).unwrap_or_else(WorkerFailure::into_response)
}

pub fn problem(status: u16, code: &str, message: &str) -> Result<Response> {
    let id = uuid::Uuid::new_v4().to_string();
    let mut response = Response::from_json(&json!({
        "error": {"code": code, "message": message, "requestId": id}
    }))?
    .with_status(status);
    response.headers_mut().set("x-request-id", &id)?;

    Ok(response)
}

pub fn not_found() -> Result<Response> {
    problem(404, "NOT_FOUND", "Conteúdo não encontrado.")
}
