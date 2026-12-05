mod session;

use serde_json::{Value, json};

use crate::host::{Fixture, Site, json_body};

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

    let winner = race(&site, &reset.active, &reset.sibling);
    reject(&site, &reset.active);
    reject(&site, &reset.sibling);
    session::revoked(&site, &full);
    session::revoked(&site, &cookie);
    session::reject_password(&site, &user.email, &site.settings.password);
    session::pending(session::password_login(&site, &user.email, &winner));
    fixture.finish();
}

fn race(site: &Site, active: &str, sibling: &str) -> String {
    let candidates = [
        format!("{}-one", site.settings.password),
        format!("{}-two", site.settings.password),
        format!("{}-three", site.settings.password),
    ];
    let replies = std::thread::scope(|scope| {
        let tokens = [active, active, sibling];
        let jobs = tokens
            .into_iter()
            .zip(&candidates)
            .map(|(token, password)| {
                scope.spawn(move || {
                    site.write("POST", COMPLETE, &[], payload(token, password))
                })
            })
            .collect::<Vec<_>>();

        jobs.into_iter()
            .map(|job| job.join().unwrap())
            .collect::<Vec<_>>()
    });

    let mut accepted = Vec::new();
    let mut refused = Vec::new();

    for (reply, password) in replies.into_iter().zip(candidates) {
        assert!(reply.headers().get("set-cookie").is_none());

        if reply.status() == 200 {
            assert_eq!(json_body(reply), json!({"ok":true}));
            accepted.push(password);
        } else {
            assert_eq!(reply.status(), 400);
            assert_eq!(json_body(reply)["error"]["code"], "RESET_INVALID");
            refused.push(password);
        }
    }

    assert_eq!(accepted.len(), 1);
    assert_eq!(refused.len(), 2);
    for password in &refused {
        session::reject_password(
            site,
            &site.settings.student.as_ref().unwrap().email,
            password,
        );
    }

    accepted.pop().unwrap()
}

fn reject(site: &Site, token: &str) {
    let response = site.write(
        "POST",
        COMPLETE,
        &[],
        payload(token, &site.settings.password),
    );
    assert_eq!(response.status(), 400);
    assert_eq!(json_body(response)["error"]["code"], "RESET_INVALID");
}

fn payload(token: &str, password: &str) -> Value {
    json!({"token":token,"password":password})
}
