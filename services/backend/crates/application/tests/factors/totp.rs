use std::time::{SystemTime, UNIX_EPOCH};

use serde_json::{Value, json};
use totp_rs::{Builder, Secret};

use super::{code, methods, post};
use crate::host::{Site, json_body};

pub(super) fn lifecycle(site: &Site, cookie: &str) {
    let password = json!({"password": site.settings.password});
    let secret = start(site, cookie);
    let short = post(site, cookie, "/totp/finish", json!({"code": "12345"}));

    assert_eq!(code(short), (400, json!("INVALID_INPUT")));

    let consumed = post(site, cookie, "/totp/finish", json!({"code": now(&secret)}));

    assert_eq!(code(consumed), (401, json!("UNAUTHORIZED")));

    let secret = start(site, cookie);
    let finished = post(site, cookie, "/totp/finish", json!({"code": now(&secret)}));

    assert_eq!(json_body(finished), json!({"ok": true}));
    assert_eq!(methods(site, cookie)["totp"], true);

    let again = post(site, cookie, "/totp/start", password.clone());

    assert_eq!(code(again), (409, json!("CONFLICT")));
    remove(site, cookie, &password);
}

fn start(site: &Site, cookie: &str) -> String {
    let body = json!({"password": site.settings.password});
    let response = post(site, cookie, "/totp/start", body);

    assert_eq!(response.status(), 200);

    let data = json_body(response);
    let secret = data["secret"].as_str().unwrap().to_owned();
    let uri = data["uri"].as_str().unwrap();

    assert!(uri.starts_with("otpauth://totp/"));
    assert!(uri.contains(&format!("secret={secret}")));
    secret
}

fn remove(site: &Site, cookie: &str, password: &Value) {
    let mut unnamed = password.clone();
    unnamed["method"] = json!("passkey");

    let refused = post(site, cookie, "/remove", unnamed);

    assert_eq!(code(refused), (400, json!("INVALID_INPUT")));

    let mut body = password.clone();
    body["method"] = json!("totp");

    let removed = post(site, cookie, "/remove", body);

    assert_eq!(json_body(removed), json!({"ok": true}));
    assert_eq!(methods(site, cookie)["totp"], false);
}

fn now(secret: &str) -> String {
    let seconds = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();

    Builder::new()
        .with_secret(Secret::try_from_base32(secret).unwrap())
        .build()
        .unwrap()
        .generate(seconds)
        .to_string()
}
