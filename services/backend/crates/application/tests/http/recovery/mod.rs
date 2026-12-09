mod budget;
mod race;
mod session;

use std::time::{SystemTime, UNIX_EPOCH};

use serde_json::{Value, json};
use totp_rs::{Builder, Secret};

use crate::host::{Fixture, Site, json_body};

const OPTIONS: &str = "/api/student/password/reset/options";
const COMPLETE: &str = "/api/student/password/reset/complete";

#[test]
fn resets_password_once_revokes_every_session_and_preserves_mfa() {
    let (fixture, site) = Fixture::recovery();
    let user = site.settings.student.as_ref().unwrap();
    let reset = site.settings.reset.as_ref().unwrap();
    let full = format!("atlas_student_session={}", user.session);
    let pending = session::password_login(&site, &user.email, &site.settings.password);
    let cookie = session::pending(pending);

    assert_eq!(session::view(&site, &full)["authenticated"], true);
    assert_eq!(session::view(&site, &cookie)["pendingMfa"], true);
    reject(&site, &reset.expired);
    reject(&site, &reset.active);
    assert_eq!(
        json_body(site.write("POST", OPTIONS, &[], json!({"token": reset.active}))),
        json!({"method": "totp"}),
    );
    let wrong_password = json!({
        "token": reset.active,
        "password": "temporary password",
        "code": "abcdef"
    });
    let wrong = site.write("POST", COMPLETE, &[], wrong_password);
    assert_invalid(wrong);
    assert_eq!(session::view(&site, &full)["authenticated"], true);

    let code = totp(&reset.totp_secret);
    let weak_password = json!({
        "token": reset.active,
        "password": user.email,
        "code": code
    });
    let weak = site.write("POST", COMPLETE, &[], weak_password);
    assert_eq!(weak.status(), 400);
    assert_eq!(json_body(weak)["error"]["code"], "PASSWORD_POLICY");
    let winner = race::replace(&site, &reset.active, &reset.sibling, &code);
    reject(&site, &reset.active);
    reject(&site, &reset.sibling);
    session::revoked(&site, &full);
    session::revoked(&site, &cookie);
    session::reject_password(&site, &user.email, &site.settings.password);
    let fresh = session::pending(session::password_login(&site, &user.email, &winner));
    let replay = site.write(
        "POST",
        "/api/student/mfa/login/totp",
        &[("cookie", &fresh)],
        json!({"code": code}),
    );
    assert_eq!(replay.status(), 401);
    assert_eq!(session::view(&site, &fresh)["pendingMfa"], true);
    fixture.finish();
}

fn totp(secret: &str) -> String {
    let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap();
    Builder::new()
        .with_secret(Secret::from(hex::decode(secret).unwrap()))
        .build()
        .unwrap()
        .generate(now.as_secs())
        .to_string()
}

fn reject(site: &Site, token: &str) {
    let response = site.write(
        "POST",
        COMPLETE,
        &[],
        payload(token, &site.settings.password),
    );
    assert_invalid(response);
}

fn assert_invalid(response: ureq::http::Response<ureq::Body>) {
    assert_eq!(response.status(), 400);
    assert_eq!(json_body(response)["error"]["code"], "RESET_INVALID");
}

fn payload(token: &str, password: &str) -> Value {
    json!({
        "token": token,
        "password": password
    })
}
