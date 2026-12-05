use axum::{Json, http::StatusCode};

pub type Reply = Result<Json<serde_json::Value>, Error>;

#[derive(Debug)]
pub struct Error(pub StatusCode, pub &'static str, pub &'static str);

impl Error {
    pub fn missing() -> Self {
        Self(
            StatusCode::NOT_FOUND,
            "NOT_FOUND",
            "Material não encontrado.",
        )
    }

    pub fn input() -> Self {
        Self(
            StatusCode::BAD_REQUEST,
            "INVALID_INPUT",
            "Verifique os dados informados.",
        )
    }

    pub fn pending() -> Self {
        Self(
            StatusCode::CONFLICT,
            "TRANSCRIPTION_PENDING",
            "Transcrição em conferência.",
        )
    }
}

impl From<worker::Error> for Error {
    fn from(error: worker::Error) -> Self {
        worker::console_error!("Storage failure: {error}");
        Self(
            StatusCode::INTERNAL_SERVER_ERROR,
            "STORAGE_ERROR",
            "Falha ao ler o acervo.",
        )
    }
}

impl axum::response::IntoResponse for Error {
    fn into_response(self) -> axum::response::Response {
        (
            self.0,
            Json(serde_json::json!({ "error": { "code": self.1, "message": self.2 } })),
        )
            .into_response()
    }
}
