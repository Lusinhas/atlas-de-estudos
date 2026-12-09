use axum::{
    Json,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde_json::{Value, json};

pub type Result<T> = std::result::Result<T, Failure>;

pub type Reply = Result<Json<Value>>;

#[derive(Debug)]
pub struct Failure(pub u16, pub &'static str, pub &'static str);

impl Failure {
    pub fn input() -> Self {
        Self(400, "INVALID_INPUT", "Confira os dados enviados.")
    }

    pub fn invalid(message: &'static str) -> Self {
        Self(400, "INVALID_INPUT", message)
    }

    pub fn denied() -> Self {
        Self(
            401,
            "UNAUTHORIZED",
            "As credenciais são inválidas ou expiraram.",
        )
    }

    pub fn missing() -> Self {
        Self(404, "NOT_FOUND", "O registro solicitado não existe.")
    }

    pub fn pending() -> Self {
        Self(409, "TRANSCRIPTION_PENDING", "Transcrição em conferência.")
    }

    pub fn conflict() -> Self {
        Self(
            409,
            "CONFLICT",
            "Confira a versão atual e os vínculos do registro.",
        )
    }

    pub fn large() -> Self {
        Self(
            413,
            "PAYLOAD_TOO_LARGE",
            "O conteúdo excede o limite permitido.",
        )
    }
}

impl From<worker::Error> for Failure {
    fn from(_: worker::Error) -> Self {
        Self(
            500,
            "INTERNAL_ERROR",
            "Não foi possível concluir a operação.",
        )
    }
}

impl IntoResponse for Failure {
    fn into_response(self) -> Response {
        let body = json!({ "error": { "code": self.1, "message": self.2 } });
        reply(self.0, body)
    }
}

pub fn reply(status: u16, value: Value) -> Response {
    (StatusCode::from_u16(status).unwrap(), Json(value)).into_response()
}
