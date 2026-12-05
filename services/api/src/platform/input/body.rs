use futures_util::StreamExt;
use serde::de::DeserializeOwned;
use worker::{
    FormData, Headers, Method, Request, RequestInit, Response, Result,
    js_sys::Uint8Array,
};

pub async fn json<T: DeserializeOwned>(
    req: &mut Request,
    limit: usize,
) -> Result<std::result::Result<T, Response>> {
    let bytes = match read(req, limit).await? {
        Ok(bytes) => bytes,
        Err(response) => return Ok(Err(response)),
    };

    match serde_json::from_slice(&bytes) {
        Ok(value) => Ok(Ok(value)),
        Err(_) => Ok(Err(crate::platform::http::problem(
            400,
            "INVALID_INPUT",
            "Dados enviados inválidos.",
        )?)),
    }
}

pub async fn read(
    req: &mut Request,
    limit: usize,
) -> Result<std::result::Result<Vec<u8>, Response>> {
    let declared = req.headers().get("content-length")?;
    if declared
        .and_then(|length| length.parse::<usize>().ok())
        .is_some_and(|n| n > limit)
    {
        return Ok(Err(too_large()?));
    }

    let Ok(mut chunks) = req.stream() else {
        return Ok(Ok(Vec::new()));
    };

    let mut bytes = Vec::new();
    while let Some(chunk) = chunks.next().await {
        let chunk = chunk?;
        if chunk.len() > limit - bytes.len() {
            return Ok(Err(too_large()?));
        }
        bytes.extend_from_slice(&chunk);
    }

    Ok(Ok(bytes))
}

pub async fn form(
    req: &mut Request,
    limit: usize,
) -> Result<std::result::Result<FormData, Response>> {
    let Some(kind) = req.headers().get("content-type")? else {
        return Ok(Err(invalid()?));
    };
    if !kind.starts_with("multipart/form-data;") {
        return Ok(Err(invalid()?));
    }

    let bytes = match read(req, limit).await? {
        Ok(bytes) => bytes,
        Err(response) => return Ok(Err(response)),
    };
    let headers = Headers::new();
    headers.set("content-type", &kind)?;
    let mut options = RequestInit::new();
    options
        .with_method(Method::Post)
        .with_headers(headers)
        .with_body(Some(Uint8Array::from(bytes.as_slice()).into()));

    let mut source = Request::new_with_init(req.url()?.as_str(), &options)?;
    match source.form_data().await {
        Ok(form) => Ok(Ok(form)),
        Err(_) => Ok(Err(invalid()?)),
    }
}

fn invalid() -> Result<Response> {
    crate::platform::http::problem(400, "INVALID_INPUT", "Envie um formulário válido.")
}

fn too_large() -> Result<Response> {
    crate::platform::http::problem(
        413,
        "PAYLOAD_TOO_LARGE",
        "O conteúdo excede o limite.",
    )
}
