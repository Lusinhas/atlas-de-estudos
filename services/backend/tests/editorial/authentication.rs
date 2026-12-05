use crate::features::account::{access::origin, signin::password};
use axum::body::Body;
use axum::extract::Request;

#[test]
fn passwords_use_salted_argon_and_verify_the_existing_account() {
    let first = password::encode("a secure test password").unwrap();
    let second = password::encode("a secure test password").unwrap();

    assert_ne!(first, second);
    assert!(first.starts_with("$argon2id$"));
    assert!(password::verify("a secure test password", &first));
    assert!(!password::verify("an incorrect password", &first));
    assert!(password::encode("short").is_err());
}

#[test]
fn editorial_origin_includes_scheme_host_and_port() {
    let prepare = |origin: &str| {
        Request::builder()
            .uri("https://estudo.example/admin")
            .header("Origin", origin)
            .body(Body::empty())
            .unwrap()
    };

    assert!(origin::check(&prepare("https://estudo.example"), None).is_ok());
    assert_eq!(
        origin::check(&prepare("http://estudo.example"), None)
            .unwrap_err()
            .0,
        403
    );
    assert!(origin::check(&prepare("https://estudo.example:8000"), None).is_err());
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

    assert!(origin::check(&prepare(allowed), Some(allowed)).is_ok());
    assert!(origin::check(&prepare("http://backend.internal"), Some(allowed)).is_err());
    assert!(
        origin::check(&prepare("https://elsewhere.example"), Some(allowed)).is_err()
    );
    assert!(origin::check(&prepare(allowed), Some("")).is_err());
}
