use std::time::Duration;

use serde_json::Value;
use ureq::http::{Request, request::Builder};
use ureq::{Agent, AsSendBody, Body};
use url::Url;

use super::settings::Settings;

pub type Response = ureq::http::Response<Body>;

pub struct Site {
    pub settings: Settings,
    agent: Agent,
}

impl Site {
    pub(crate) fn from_frame(frame: &str) -> Self {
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
