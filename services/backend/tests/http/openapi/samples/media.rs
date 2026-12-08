use crate::host::Site;
use serde_json::Value;

pub(super) fn verify(site: &Site, doc: &Value) {
    let path = "/api/assets/medidas/escala.svg";
    let mut response = site.get(path, &[("range", "bytes=0-3")]);
    assert_eq!(response.status(), 206);
    let mime = response.headers()["content-type"].to_str().unwrap();
    let schema = &doc["paths"]["/api/assets/{key}"]["get"]["responses"]["206"];
    let types = schema["content"].as_object().expect("binary media types");
    let entry = types
        .get(mime)
        .or_else(|| types.get("image/*"))
        .or_else(|| types.get("*/*"))
        .expect("document the MIME type of the stored asset");
    assert_eq!(entry["schema"]["format"], "binary");
    assert!(
        schema["headers"]
            .as_object()
            .unwrap()
            .keys()
            .any(|h| h.eq_ignore_ascii_case("Content-Range"))
    );
    assert!(
        response.headers()["content-range"]
            .to_str()
            .unwrap()
            .starts_with("bytes 0-3/")
    );
    assert_eq!(response.body_mut().read_to_vec().unwrap(), b"<svg");
    revalidate(site, path);
}

fn revalidate(site: &Site, path: &str) {
    let mut whole = site.get(path, &[]);
    let headers = whole.headers().clone();
    let body = whole.body_mut().read_to_vec().unwrap();
    let etag = headers["etag"].to_str().unwrap();

    let mut stale = site.get(path, &[("if-none-match", "\"antiga\"")]);
    let checked = stale.headers().clone();

    assert_eq!(whole.status(), 200);
    assert_eq!(stale.status(), 200);
    assert_eq!(stale.body_mut().read_to_vec().unwrap(), body);
    assert!(body.starts_with(b"<svg"));

    for name in ["etag", "last-modified", "content-type", "accept-ranges"] {
        assert_eq!(headers[name], checked[name], "{name}");
    }

    assert_eq!(site.get(path, &[("if-none-match", etag)]).status(), 304);

    let head = site.head(path, &[]);

    assert_eq!(head.headers()["etag"], etag);
    assert_eq!(head.headers()["last-modified"], headers["last-modified"]);
}
