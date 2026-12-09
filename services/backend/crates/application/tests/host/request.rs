use std::time::Duration;

use serde::{Deserialize, Serialize};
use serde_json::Value;
use ureq::http::{Request, request::Builder};
use ureq::{Agent, AsSendBody, Body};
use url::Url;

pub type Response = ureq::http::Response<Body>;

pub struct Site {
    pub settings: Settings,
    agent: Agent,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Settings {
    pub web_origin: Option<String>,
    pub origin: String,
    pub editor: String,
    pub password: String,
    pub question: String,
    pub student: Option<Student>,
    pub reset: Option<Reset>,
}

#[derive(Deserialize)]
pub struct Student {
    pub email: String,
    pub admin: String,
    pub publisher: String,
    pub expired: String,
    pub session: String,
    pub verification: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Reset {
    pub active: String,
    pub sibling: String,
    pub expired: String,
    pub totp_secret: String,
}

impl Site {
    pub(super) fn from_frame(frame: &str) -> Self {
        let settings: Settings =
            serde_json::from_str(frame).expect("receive the fixture configuration");
        let origin = Url::parse(&settings.origin).expect("valid fixture origin");

        assert_eq!(origin.scheme(), "http");
        assert_eq!(origin.host_str(), Some("127.0.0.1"));
        let agent = Agent::config_builder()
            .proxy(None)
            .max_redirects(0)
            .http_status_as_error(false)
            .timeout_global(Some(Duration::from_secs(20)))
            .build()
            .into();

        Self { settings, agent }
    }

    pub fn get(&self, path: &str, headers: &[(&str, &str)]) -> Response {
        let request = Request::get(format!("{}{path}", self.settings.origin));

        self.send(request, headers, ())
    }

    pub fn head(&self, path: &str, headers: &[(&str, &str)]) -> Response {
        let request = Request::head(format!("{}{path}", self.settings.origin));

        self.send(request, headers, ())
    }

    pub fn options(&self, path: &str) -> Response {
        let request = Request::options(format!("{}{path}", self.settings.origin));

        self.send(request, &[], ())
    }

    pub fn write(
        &self,
        method: &str,
        path: &str,
        headers: &[(&str, &str)],
        value: impl Serialize,
    ) -> Response {
        let body = serde_json::to_vec(&value).expect("serialize request body");
        let typed = [&[("content-type", "application/json")][..], headers].concat();

        self.submit(method, path, &typed, body)
    }

    pub fn remove(&self, path: &str, headers: &[(&str, &str)]) -> Response {
        let detail = json_body(self.get(path, headers));
        let revision = detail["revision"].as_str().expect("record revision");

        self.write(
            "DELETE",
            &format!("{path}?revision={revision}"),
            headers,
            (),
        )
    }

    pub fn submit(
        &self,
        method: &str,
        path: &str,
        headers: &[(&str, &str)],
        body: Vec<u8>,
    ) -> Response {
        let mut request = Request::builder()
            .method(method)
            .uri(format!("{}{path}", self.settings.origin));
        if !headers
            .iter()
            .any(|(key, _)| key.eq_ignore_ascii_case("origin"))
        {
            request = request.header(
                "origin",
                self.settings
                    .web_origin
                    .as_ref()
                    .unwrap_or(&self.settings.origin),
            );
        }

        self.send(request, headers, body)
    }

    pub(super) fn send(
        &self,
        mut request: Builder,
        headers: &[(&str, &str)],
        body: impl AsSendBody,
    ) -> Response {
        for &(name, value) in headers {
            request = request.header(name, value);
        }

        let request = request.body(body).expect("valid HTTP request");
        self.agent.run(request).expect("local HTTP transport")
    }
}

pub fn json_body(mut response: Response) -> Value {
    let body = response.body_mut().read_to_vec().expect("read HTTP body");
    serde_json::from_slice(&body).expect("valid JSON response")
}
