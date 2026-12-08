use crate::features::account::{
    access::origin,
    password::{Replacement, verify},
};
use axum::body::Body;
use axum::extract::Request;

#[test]
fn passwords_use_salted_argon_and_verify_the_existing_account() {
    let replacement =
        || Replacement::validate("a secure test password", "editor").unwrap();
    let first = replacement().encode().unwrap();
    let second = replacement().encode().unwrap();

    assert_ne!(first, second);
    assert!(first.starts_with("$argon2id$"));
    assert!(verify("a secure test password", &first));
    assert!(!verify("an incorrect password", &first));
}

#[test]
fn new_password_policy_rejects_predictable_values_and_accepts_unicode() {
    let check =
        |password| Replacement::validate(password, "pessoa-do-estudo@example.invalid");
    for weak in [
        "curta demais",
        "     senha curta      ",
        "PESSOA-DO-ESTUDO@EXAMPLE.INVALID",
        "pessoa-do-estudo",
        "Minha Senha123456!!",
        "ｐａｓｓｗｏｒｄ123456789!",
        "1234567890123456!",
        "qwertyuiopasdfghjkl",
        "13924azB13924azB",
        "🔒🔒🔒🔒🔒🔒🔒🔒🔒🔒🔒🔒🔒🔒🔒",
    ] {
        assert!(matches!(check(weak), Err(failure) if failure.1 == "PASSWORD_POLICY"));
    }

    assert!(check("uma avó lê histórias ao pôr do sol").is_ok());
    assert!(check("marfim pão sal").is_err());
    let longest = format!("{} janela azul", "é".repeat(250));
    assert_eq!(longest.len(), 512);
    assert!(check(&longest).is_ok());
    assert!(check(&format!("{longest}!")).is_err());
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
fn every_session_cookie_is_secure_unless_the_origin_is_local_http() {
    use crate::transport::request::{Cookie, attach, cookie};

    let issued = |origin: Option<&str>| {
        let mut headers = axum::http::HeaderMap::new();
        let mut response = axum::response::Response::new(Body::empty());
        let session = Cookie {
            name: "atlas_admin_session",
            value: "token",
            age: Some(60),
            site: "Strict",
            script: false,
        };

        if let Some(origin) = origin {
            headers.insert("origin", origin.parse().unwrap());
        }

        attach(&mut response, &headers, session).unwrap();
        response.headers()["set-cookie"]
            .to_str()
            .unwrap()
            .to_owned()
    };

    for origin in [
        None,
        Some("https://estudo.example"),
        Some("http://estudo.example"),
    ] {
        assert!(issued(origin).ends_with("; Secure; HttpOnly"), "{origin:?}");
    }

    let local = issued(Some("http://localhost:8787"));
    let mut headers = axum::http::HeaderMap::new();

    headers.insert("cookie", "a=1; atlas_admin_session=abc".parse().unwrap());

    assert_eq!(
        local,
        "atlas_admin_session=token; Path=/; SameSite=Strict; Max-Age=60; HttpOnly"
    );
    assert_eq!(cookie(&headers, "atlas_admin_session"), Some("abc"));
    assert_eq!(cookie(&headers, "atlas_admin_csrf"), None);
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

#[cfg(not(target_arch = "wasm32"))]
#[test]
fn login_window_retains_the_active_budget_and_purges_only_expired_counters() {
    use crate::features::account::limits::{
        BUMP, COUNTS, PAIR, PURGE, WINDOW, actor_key, blocked,
    };

    let db = rusqlite::Connection::open_in_memory().unwrap();
    db.execute_batch(include_str!("../../migrations/0101_operations.sql"))
        .unwrap();
    db.execute_batch(include_str!("../../migrations/0114_login_retention.sql"))
        .unwrap();
    db.execute_batch("CREATE TABLE fixture_note(value TEXT); INSERT INTO fixture_note VALUES ('preserve');
        INSERT INTO admin_users(id,username,created_at) VALUES ('editor','synthetic','2026-01-01');")
        .unwrap();

    let window: i64 = db.query_row(WINDOW, [], |row| row.get(0)).unwrap();
    let key = actor_key(window, "ip", "192.0.2.1");
    assert_ne!(key, actor_key(window + 1, "ip", "192.0.2.1"));
    assert_ne!(key, actor_key(window, "user", "192.0.2.1"));

    db.execute(
        "INSERT INTO admin_login_limits VALUES ('other',?1,10),('expired',?2,7)",
        [window, window - 1],
    )
    .unwrap();

    for count in 1..=PAIR {
        db.execute(BUMP, rusqlite::params![key, window]).unwrap();

        let keys = serde_json::json!([key, "expired"]).to_string();
        let actual: i64 = db
            .query_row(COUNTS, rusqlite::params![keys, window], |row| row.get(1))
            .unwrap();

        assert_eq!(actual as u64, count);
        assert_eq!(blocked(actual as u64, PAIR), count == PAIR);
    }

    assert_eq!(db.execute(PURGE, []).unwrap(), 1);
    let rows: u32 = db
        .query_row(
            "SELECT count(*) FROM admin_login_limits WHERE window_start=?",
            [window],
            |row| row.get(0),
        )
        .unwrap();
    assert_eq!(rows, 2);
    assert_eq!(
        db.query_row("SELECT value FROM fixture_note", [], |row| row
            .get::<_, String>(0))
            .unwrap(),
        "preserve"
    );
    assert_eq!(
        db.query_row("SELECT username FROM admin_users", [], |row| row
            .get::<_, String>(0))
            .unwrap(),
        "synthetic",
    );
}
