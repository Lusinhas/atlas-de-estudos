use crate::host::{Site, json_body};

pub fn request_ids(site: &Site) {
    let supplied = "01234567-89ab-4def-8012-3456789abcde";
    let path = "/api/route-without-handler";

    let read = || {
        let response = site.get(path, &[("x-request-id", supplied)]);
        assert_eq!(response.status(), 404);
        let id = response.headers()["x-request-id"]
            .to_str()
            .unwrap()
            .to_owned();

        assert_ne!(id, supplied);
        assert_eq!(json_body(response)["error"]["requestId"], id);

        id
    };

    assert_ne!(read(), read());
}
