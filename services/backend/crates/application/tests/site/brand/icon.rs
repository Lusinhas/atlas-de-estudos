use serde_json::json;

use super::public::{conforms, revalidates};
use crate::site::{change, data_url, identity, key, png, refused, upload, webp};
use crate::{contracts::Session, host::Site};

const IMMUTABLE: &str = "public, max-age=31536000, immutable";

pub(crate) fn lifecycle(site: &Site, admin: &Session) {
    let first = png(256, 256);
    let uploaded = change(
        site,
        admin,
        json!({ "icon": data_url("image/png", &first) }),
    );
    let url = format!("/api/site/icon/{}", key(&first, "png"));
    let expected = json!({
        "key": key(&first, "png"),
        "url": url,
        "width": 256,
        "height": 256
    });

    assert_eq!(uploaded["icon"], expected);
    assert_eq!(identity(site)["icon"], expected);
    conforms(site, admin, &identity(site));
    served(site, &url, "image/png", &first);

    let second = webp(512);
    let replaced = change(site, admin, json!({ "icon": upload(&second) }));
    let next = format!("/api/site/icon/{}", key(&second, "webp"));
    let repeated = change(site, admin, json!({ "icon": upload(&second) }));

    assert_eq!(replaced["icon"]["url"], next);
    assert_eq!(repeated, replaced);
    served(site, &next, "image/webp", &second);
    served(site, &url, "image/png", &first);
    missing(site);
}

fn served(site: &Site, url: &str, mime: &str, bytes: &[u8]) {
    let mut response = site.get(url, &[]);
    let fields = response.headers().clone();
    let etag = fields["etag"].to_str().unwrap().to_owned();

    assert_eq!(response.status(), 200, "{url}");
    assert_eq!(fields["content-type"], mime);
    assert_eq!(fields["cache-control"], IMMUTABLE);
    assert_eq!(
        fields["content-security-policy"],
        "default-src 'none'; sandbox"
    );
    assert_eq!(fields["x-content-type-options"], "nosniff");
    assert!(url.contains(etag.trim_matches('"')));
    assert_eq!(response.body_mut().read_to_vec().unwrap(), bytes);
    revalidates(site, url, &etag);

    let head = site.head(url, &[]);

    assert_eq!(head.status(), 200);
    assert_eq!(head.headers()["content-length"], bytes.len().to_string());
}

fn missing(site: &Site) {
    for key in [
        format!("{}.png", "0".repeat(64)),
        format!("{}.gif", "a".repeat(64)),
        "ABC.png".to_owned(),
        "..%2Fsecret.png".to_owned(),
    ] {
        let path = format!("/api/site/icon/{key}");

        refused(site.get(&path, &[]), 404, "NOT_FOUND", &key);
    }
}
