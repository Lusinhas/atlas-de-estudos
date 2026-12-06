use serde_json::json;

use crate::host::{Site, json_body};

use super::{COMPLETE, session};

pub(super) fn replace(site: &Site, active: &str, sibling: &str, code: &str) -> String {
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
                    site.write(
                        "POST",
                        COMPLETE,
                        &[],
                        json!({
                            "token": token,
                            "password": password,
                            "code": code
                        }),
                    )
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
            assert_eq!(json_body(reply), json!({"ok": true}));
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
