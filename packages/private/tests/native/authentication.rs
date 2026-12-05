use crate::account::{access, password};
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
    assert!(access::origin(&prepare("https://estudo.example")).is_ok());
    assert_eq!(
        access::origin(&prepare("http://estudo.example"))
            .unwrap_err()
            .0,
        403
    );
    assert!(access::origin(&prepare("https://estudo.example:8000")).is_err());
}
