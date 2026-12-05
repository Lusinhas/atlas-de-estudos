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
}
