mod passkey;
mod totp;

use serde_json::{Value, json};

use crate::host::{Fixture, Response, Site, json_body};

const FACTORS: &str = "/api/student/mfa";

#[test]
fn enrolling_and_removing_factors_requires_a_full_session_and_the_password() {
    let (fixture, site) = Fixture::restricted(false);
    let student = site.settings.student.as_ref().unwrap();
    let publisher = crate::access::login(&site, &student.publisher, false);
    let admin = crate::access::login(&site, &student.admin, false);

    gate(&site, &admin);
    totp::lifecycle(&site, &publisher);
    passkey::ceremony(&site, &admin);
    fixture.finish();
}

fn gate(site: &Site, cookie: &str) {
    let student = site.settings.student.as_ref().unwrap();
    let pending = crate::access::login(site, &student.email, true);
    let body = json!({"password": site.settings.password, "label": "Chave"});
    let foreign = [("cookie", cookie), ("origin", "https://elsewhere.example")];

    for path in ["/totp/start", "/passkeys/start"] {
        let address = format!("{FACTORS}{path}");
        let refused = post(site, &pending, path, body.clone());
        let elsewhere = site.write("POST", &address, &foreign, &body);

        assert_eq!(code(refused), (401, json!("UNAUTHORIZED")), "{path}");
        assert_eq!(code(elsewhere), (403, json!("ORIGIN_INVALID")), "{path}");
    }

    let wrong = json!({"password": "not the password", "label": "Chave"});

    for path in ["/totp/start", "/passkeys/start"] {
        let response = post(site, cookie, path, wrong.clone());

        assert_eq!(code(response), (401, json!("UNAUTHORIZED")), "{path}");
    }

    assert_eq!(
        methods(site, cookie),
        json!({"totp": false, "passkeys": []})
    );
}

fn post(site: &Site, cookie: &str, path: &str, body: Value) -> Response {
    let address = format!("{FACTORS}{path}");

    site.write("POST", &address, &[("cookie", cookie)], body)
}

fn methods(site: &Site, cookie: &str) -> Value {
    let response = site.get(FACTORS, &[("cookie", cookie)]);

    assert_eq!(response.status(), 200);
    json_body(response)
}

fn code(response: Response) -> (u16, Value) {
    let status = response.status().as_u16();

    (status, json_body(response)["error"]["code"].clone())
}
