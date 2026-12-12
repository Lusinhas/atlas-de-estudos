use atlas_interface::models::{Failure, Result};
use atlas_interface::services::header;
use axum::extract::Request;
use url::Url;
use worker::{Env, js_sys::Reflect, wasm_bindgen::JsValue};

pub fn require(req: &Request, env: &Env) -> Result<()> {
    let key = JsValue::from_str("WEB_ORIGIN");
    let binding = Reflect::get(env, &key).map_err(|_| denied())?;

    if binding.is_undefined() {
        return check(req, None);
    }

    let value = binding.as_string().ok_or_else(denied)?;
    check(req, Some(&value))
}

pub(crate) fn check(req: &Request, configured: Option<&str>) -> Result<()> {
    let expected = match configured {
        Some(raw) => {
            let parsed = Url::parse(raw).map_err(|_| denied())?;
            let origin = parsed.origin().ascii_serialization();

            if !matches!(parsed.scheme(), "http" | "https")
                || parsed.as_str() != format!("{origin}/")
            {
                return Err(denied());
            }

            origin
        }
        None => {
            let host = req
                .uri()
                .authority()
                .map(|a| a.as_str())
                .unwrap_or_else(|| header(req.headers(), "host"));

            if host.is_empty() {
                return Err(denied());
            }

            let scheme = req.uri().scheme_str().unwrap_or_else(|| {
                if host.starts_with("127.0.0.1:") || host.starts_with("localhost:") {
                    "http"
                } else {
                    "https"
                }
            });
            format!("{scheme}://{host}")
        }
    };

    if header(req.headers(), "origin") != expected {
        return Err(denied());
    }

    Ok(())
}

fn denied() -> Failure {
    Failure(403, "ORIGIN_INVALID", "A origem da solicitação é inválida.")
}

#[cfg(test)]
mod tests {
    use axum::{body::Body, extract::Request};

    use super::check;

    #[test]
    fn editorial_origin_includes_scheme_host_and_port() {
        let prepare = |origin: &str| {
            Request::builder()
                .uri("https://estudo.example/admin")
                .header("Origin", origin)
                .body(Body::empty())
                .unwrap()
        };

        assert!(check(&prepare("https://estudo.example"), None).is_ok());
        assert_eq!(
            check(&prepare("http://estudo.example"), None)
                .unwrap_err()
                .0,
            403
        );
        assert!(check(&prepare("https://estudo.example:8000"), None).is_err());
    }

    #[test]
    fn configured_frontend_origin_controls_requests_on_the_service_host() {
        let prepare = |origin: &str| {
            Request::builder()
                .uri("http://backend.internal/api/admin/login")
                .header("Origin", origin)
                .header("X-Forwarded-Host", "elsewhere.example")
                .body(Body::empty())
                .unwrap()
        };
        let allowed = "https://estudo.example";

        assert!(check(&prepare(allowed), Some(allowed)).is_ok());
        assert!(check(&prepare("http://backend.internal"), Some(allowed)).is_err());
        assert!(check(&prepare("https://elsewhere.example"), Some(allowed)).is_err());
        assert!(check(&prepare(allowed), Some("")).is_err());
    }

    #[test]
    fn configured_origins_must_be_bare_http_addresses() {
        let request = Request::builder()
            .uri("/api/admin/login")
            .header("Origin", "https://estudo.example")
            .body(Body::empty())
            .unwrap();

        for configured in [
            "https://estudo.example/painel",
            "https://estudo.example/?x=1",
            "ftp://estudo.example",
            "estudo.example",
        ] {
            assert!(check(&request, Some(configured)).is_err(), "{configured}");
        }
    }

    #[test]
    fn hosts_without_a_scheme_assume_http_only_on_loopback() {
        let prepare = |host: &str, origin: &str| {
            Request::builder()
                .uri("/api/admin/login")
                .header("Host", host)
                .header("Origin", origin)
                .body(Body::empty())
                .unwrap()
        };

        assert!(
            check(&prepare("127.0.0.1:8787", "http://127.0.0.1:8787"), None).is_ok()
        );
        assert!(
            check(&prepare("localhost:8787", "http://localhost:8787"), None).is_ok()
        );
        assert!(
            check(&prepare("estudo.example", "https://estudo.example"), None).is_ok()
        );
        assert!(
            check(&prepare("estudo.example", "http://estudo.example"), None).is_err()
        );
        assert!(check(&prepare("", ""), None).is_err());
    }
}
