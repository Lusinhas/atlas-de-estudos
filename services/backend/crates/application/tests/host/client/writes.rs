use serde::Serialize;
use ureq::http::Request;

use super::site::{Response, Site, json_body};

impl Site {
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
}
