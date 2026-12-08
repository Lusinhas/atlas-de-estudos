use serde_json::{Value, json};

use super::PAIR;
use crate::host::{Site, json_body};

const PATH: &str = "/api/student/login";
const SCHOOL: [(&str, &str); 1] = [("cf-connecting-ip", "198.51.100.10")];
const INTRUDER: [(&str, &str); 1] = [("cf-connecting-ip", "198.51.100.20")];

pub(crate) fn verify(site: &Site) {
    let email = &site.settings.student.as_ref().unwrap().email;

    successes_never_count(site, email);
    failures_lock_only_the_failing_network(site, email);
}

fn successes_never_count(site: &Site, email: &str) {
    for _ in 0..=PAIR + 2 {
        let response = site.write("POST", PATH, &SCHOOL, credentials(site, email));

        assert_eq!(response.status(), 200);
    }
}

fn failures_lock_only_the_failing_network(site: &Site, email: &str) {
    let wrong = json!({"email": email, "password": "senha errada de outra pessoa"});

    for _ in 0..PAIR {
        let response = site.write("POST", PATH, &INTRUDER, &wrong);

        assert_eq!(response.status(), 401);
    }

    let limited = site.write("POST", PATH, &INTRUDER, credentials(site, email));
    assert_eq!(limited.status(), 429);
    assert_eq!(json_body(limited)["error"]["code"], "RATE_LIMIT");

    let owner = site.write("POST", PATH, &SCHOOL, credentials(site, email));
    assert_eq!(owner.status(), 200);
}

fn credentials(site: &Site, email: &str) -> Value {
    json!({"email": email, "password": site.settings.password})
}
