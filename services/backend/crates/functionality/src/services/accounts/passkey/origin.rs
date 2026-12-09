use axum::extract::Request;
use url::Url;

use atlas_interface::models::{Failure, Result};
use atlas_interface::services::header;

pub(crate) struct Origin {
    pub value: String,
    pub rp: String,
}

impl Origin {
    pub(crate) fn require(req: &Request, env: &worker::Env) -> Result<Self> {
        let claim = header(req.headers(), "origin");
        let actual = Url::parse(claim).map_err(|_| denied())?;
        let local = env
            .var("ATLAS_STUDENT_LOCAL")
            .is_ok_and(|v| v.to_string() == "1");
        let rp = actual.host_str().ok_or_else(denied)?.to_owned();

        if claim != actual.origin().ascii_serialization() {
            return Err(denied());
        }

        if let Ok(allowed) = env.var("WEB_ORIGIN") {
            let configured = Url::parse(&allowed.to_string()).map_err(|_| denied())?;

            if configured.as_str() != format!("{claim}/")
                || (actual.scheme() != "https" && !local_loopback(&actual, local))
            {
                return Err(denied());
            }
        } else if !local_loopback(&actual, local) || !same_local_host(&actual, req) {
            return Err(denied());
        }

        Ok(Self {
            value: claim.to_owned(),
            rp,
        })
    }
}

fn local_loopback(url: &Url, local: bool) -> bool {
    local
        && url.scheme() == "http"
        && matches!(url.host_str(), Some("localhost" | "127.0.0.1"))
}

fn same_local_host(url: &Url, req: &Request) -> bool {
    let authority = req
        .uri()
        .authority()
        .map_or_else(|| header(req.headers(), "host"), |value| value.as_str());

    Url::parse(&format!("http://{authority}"))
        .is_ok_and(|site| site.origin() == url.origin())
}

fn denied() -> Failure {
    Failure(403, "ORIGIN_INVALID", "A origem da solicitação é inválida.")
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use axum::body::Body;
    use axum::extract::Request;
    use url::Url;

    use super::{local_loopback, same_local_host};

    fn url(raw: &str) -> Url {
        Url::parse(raw).unwrap()
    }

    #[test]
    fn loopback_passkeys_need_local_mode_plain_http_and_a_loopback_host() {
        assert!(local_loopback(&url("http://127.0.0.1:8787"), true));
        assert!(local_loopback(&url("http://localhost:8787"), true));
        assert!(!local_loopback(&url("http://127.0.0.1:8787"), false));
        assert!(!local_loopback(&url("https://localhost:8787"), true));
        assert!(!local_loopback(&url("http://estudo.example"), true));
        assert!(!local_loopback(&url("http://[::1]:8787"), true));
    }

    #[test]
    fn the_local_origin_must_match_the_requested_host_and_port() {
        let request = |host: &str| {
            Request::builder()
                .uri("/api/student/mfa/passkeys/start")
                .header("host", host)
                .body(Body::empty())
                .unwrap()
        };
        let origin = url("http://127.0.0.1:8787");

        assert!(same_local_host(&origin, &request("127.0.0.1:8787")));
        assert!(!same_local_host(&origin, &request("127.0.0.1:8788")));
        assert!(!same_local_host(&origin, &request("localhost:8787")));
        assert!(!same_local_host(&origin, &request("")));
    }
}
