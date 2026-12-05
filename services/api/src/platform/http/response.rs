use axum::{
    body::Body,
    http::StatusCode,
    response::{IntoResponse, Response as AxumResponse},
};
use serde_json::json;
use worker::{HttpResponse, Response, Result};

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

pub(crate) fn reply(result: Result<Response>) -> AxumResponse {
    match result.and_then(HttpResponse::try_from) {
        Ok(response) => response.map(Body::new),
        Err(error) => {
            worker::console_error!("Atlas API: {}", error);

            problem(500, "INTERNAL", "Não foi possível concluir a operação.")
                .and_then(HttpResponse::try_from)
                .map(|response| response.map(Body::new))
                .unwrap_or_else(|_| StatusCode::INTERNAL_SERVER_ERROR.into_response())
        }
    }
}
