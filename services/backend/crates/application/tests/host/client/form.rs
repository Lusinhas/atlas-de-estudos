use ureq::http::Request;

use super::site::{Response, Site};

const BOUNDARY: &str = "atlas-upload-boundary";

impl Site {
    pub fn upload(
        &self,
        path: &str,
        headers: &[(&str, &str)],
        alt: &str,
        file: &[u8],
    ) -> Response {
        let origin = self
            .settings
            .web_origin
            .as_ref()
            .unwrap_or(&self.settings.origin);
        let request = Request::builder()
            .method("POST")
            .uri(format!("{}{path}", self.settings.origin))
            .header("origin", origin)
            .header(
                "content-type",
                format!("multipart/form-data; boundary={BOUNDARY}"),
            );

        self.send(request, headers, multipart(alt, file))
    }
}

fn multipart(alt: &str, file: &[u8]) -> Vec<u8> {
    let mut body = format!(
        "--{BOUNDARY}\r\nContent-Disposition: form-data; name=\"alt\"\r\n\r\n{alt}\r\n\
         --{BOUNDARY}\r\nContent-Disposition: form-data; name=\"file\"; \
         filename=\"icone.png\"\r\nContent-Type: image/png\r\n\r\n"
    )
    .into_bytes();

    body.extend_from_slice(file);
    body.extend_from_slice(format!("\r\n--{BOUNDARY}--\r\n").as_bytes());
    body
}
