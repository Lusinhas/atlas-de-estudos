use serde_json::{Value, json};

use crate::host::{Site, json_body};

pub(super) fn verify(site: &Site, first: &str, second: &str) {
    let owner = [("cookie", first)];
    let other = [("cookie", second)];
    assert_eq!(current(site, &owner), Value::Null);
    assert_eq!(current(site, &other), Value::Null);
    invalid(site, &owner);

    let statuses = std::thread::scope(|scope| {
        let a = scope.spawn(|| claim(site, &owner, "Luna.42").status().as_u16());
        let b = scope.spawn(|| claim(site, &other, "luna.42").status().as_u16());
        [a.join().unwrap(), b.join().unwrap()]
    });
    assert!(matches!(statuses, [200, 409] | [409, 200]), "{statuses:?}");

    let (winner, loser) = if statuses[0] == 200 {
        (owner, other)
    } else {
        (other, owner)
    };
    rename(site, &winner, &loser);
    let fixture = site.settings.student.as_ref().unwrap();
    let publisher = crate::access::login(site, &fixture.publisher, false);
    assert_eq!(
        current(site, &[("cookie", &publisher)]),
        current(site, &other)
    );
}

fn invalid(site: &Site, owner: &[(&str, &str)]) {
    for invalid in [
        json!({}),
        json!({"username":""}),
        json!({"username":"a b"}),
        json!({"username":"ábc"}),
        json!({"username":true}),
        json!({"username":"Ana","id":"someone-else"}),
    ] {
        let result = site.write("PATCH", super::PROFILE, owner, invalid);
        assert_eq!(result.status(), 400);
        assert_eq!(json_body(result)["error"]["code"], "INVALID_USERNAME");
    }
}

fn rename(site: &Site, winner: &[(&str, &str)], loser: &[(&str, &str)]) {
    let changed = claim(site, winner, "LUNA.42");
    assert_eq!(changed.status(), 200);
    assert_eq!(json_body(changed), json!({"username":"LUNA.42"}));
    assert_eq!(current(site, winner), "LUNA.42");
    assert_eq!(current(site, loser), Value::Null);

    let unavailable = claim(site, loser, "LuNa.42");
    assert_eq!(unavailable.status(), 409);
    assert_eq!(json_body(unavailable)["error"]["code"], "USERNAME_TAKEN");

    let removed = site.write("PATCH", super::PROFILE, winner, json!({"username":null}));
    assert_eq!(removed.status(), 200);
    assert_eq!(json_body(removed), json!({"username":null}));
    assert_eq!(claim(site, loser, "Luna.42").status(), 200);
    assert_eq!(current(site, winner), Value::Null);
    assert_eq!(current(site, loser), "Luna.42");

    let login = site.write(
        "POST",
        "/api/student/login",
        &[],
        json!({"email":"Luna.42","password":site.settings.password}),
    );
    assert_eq!(login.status(), 400);
    assert!(login.headers().get("set-cookie").is_none());
    assert_eq!(json_body(login)["error"]["code"], "INVALID_INPUT");
}

fn claim(
    site: &Site,
    headers: &[(&str, &str)],
    username: &str,
) -> crate::host::Response {
    site.write(
        "PATCH",
        super::PROFILE,
        headers,
        json!({"username":username}),
    )
}

fn current(site: &Site, headers: &[(&str, &str)]) -> Value {
    let result = site.get("/api/student/session", headers);
    assert_eq!(result.status(), 200);
    assert!(
        result.headers()["cache-control"]
            .to_str()
            .unwrap()
            .split(',')
            .any(|directive| directive.trim() == "no-store")
    );
    let state = json_body(result);
    assert_eq!(state["authenticated"], true);
    state
        .get("username")
        .expect("private profile field")
        .clone()
}
