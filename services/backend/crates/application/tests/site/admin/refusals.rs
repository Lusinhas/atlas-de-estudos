use serde_json::json;

use crate::host::Site;
use crate::site::{ADMIN, Viewers, headers, identity, refused};

pub(crate) fn refusals(site: &Site, viewers: &Viewers) {
    let before = identity(site);
    let body = json!({ "name": "Outro nome" });
    let student = [("cookie", viewers.student.as_str())];
    let editor = headers(&viewers.editor);
    let [cookie, csrf] = headers(&viewers.admin);
    let foreign = [cookie, csrf, ("origin", "https://elsewhere.example")];
    let typed = [cookie, csrf, ("content-type", "text/plain")];

    refused(site.get(ADMIN, &[]), 401, "UNAUTHORIZED", "visitor");
    refused(
        site.write("PATCH", ADMIN, &[], &body),
        401,
        "UNAUTHORIZED",
        "visitor",
    );

    for (auth, label) in [(&student[..], "student"), (&editor[..], "editor")] {
        refused(site.get(ADMIN, auth), 403, "FORBIDDEN", label);
        refused(
            site.write("PATCH", ADMIN, auth, &body),
            403,
            "FORBIDDEN",
            label,
        );
    }

    let unsigned = site.write("PATCH", ADMIN, &[cookie], &body);
    let elsewhere = site.write("PATCH", ADMIN, &foreign, &body);
    let text = site.submit("PATCH", ADMIN, &typed, body.to_string().into_bytes());

    refused(unsigned, 403, "CSRF_INVALID", "without CSRF");
    refused(elsewhere, 403, "ORIGIN_INVALID", "foreign origin");
    refused(text, 415, "UNSUPPORTED_MEDIA_TYPE", "plain text");
    assert_eq!(identity(site), before);
}
