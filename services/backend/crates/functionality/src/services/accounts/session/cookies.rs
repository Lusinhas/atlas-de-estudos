use axum::{extract::Request, response::Response};

use atlas_infrastructure::services::crypto::hash;
use atlas_interface::{
    models::Result,
    services::{Cookie, attach as set, cookie},
};

const COOKIE: &str = "atlas_student_session";

pub(crate) fn token(req: &Request) -> Option<String> {
    let value = cookie(req.headers(), COOKIE)?;

    (value.len() == 64 && value.bytes().all(|ch| ch.is_ascii_hexdigit()))
        .then(|| hash(value.as_bytes()))
}

pub(crate) fn attach(
    response: &mut Response,
    req: &Request,
    value: &str,
    max_age: Option<u32>,
) -> Result<()> {
    let session = Cookie {
        name: COOKIE,
        value,
        age: max_age,
        site: "Lax",
        script: false,
    };

    set(response, req.headers(), session)
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use axum::{body::Body, extract::Request, response::Response};

    use super::{attach, token};
    use atlas_infrastructure::services::crypto::hash;

    fn request(cookie: &str, origin: &str) -> Request {
        Request::builder()
            .uri("https://estudo.example/api/student/login")
            .header("cookie", cookie)
            .header("origin", origin)
            .body(Body::empty())
            .unwrap()
    }

    fn issued(origin: &str, age: Option<u32>) -> String {
        let mut response = Response::new(Body::empty());

        attach(&mut response, &request("", origin), "valor", age).unwrap();
        response.headers()["set-cookie"]
            .to_str()
            .unwrap()
            .to_owned()
    }

    #[test]
    fn only_a_hex_token_of_64_characters_identifies_the_session() {
        let value = "ab".repeat(32);
        let cookie = format!("tema=escuro; atlas_student_session={value}");

        assert_eq!(token(&request(&cookie, "")), Some(hash(value.as_bytes())));

        let short = format!("atlas_student_session={}", "a".repeat(63));
        let symbol = format!("atlas_student_session={}z", "a".repeat(63));
        let other = format!("atlas_session={value}");

        for cookie in ["", short.as_str(), symbol.as_str(), other.as_str()] {
            assert_eq!(token(&request(cookie, "")), None, "{cookie}");
        }
    }

    #[test]
    fn session_cookies_are_lax_http_only_and_last_only_when_remembered() {
        assert_eq!(
            issued("https://estudo.example", Some(28_800)),
            "atlas_student_session=valor; Path=/; SameSite=Lax; Max-Age=28800; \
             Secure; HttpOnly"
        );
        assert_eq!(
            issued("http://127.0.0.1:8787", None),
            "atlas_student_session=valor; Path=/; SameSite=Lax; HttpOnly"
        );
    }
}
