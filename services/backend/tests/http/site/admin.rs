use serde_json::json;

use super::{ADMIN, Viewers, data_url, headers, identity, png, refused, upload};
use crate::{contracts::Session, host::Site};

const SHAPE: &str = "Envie name, shortName ou icon, sem outros campos.";

const NAME: &str = "Informe um nome de 1 a 60 caracteres, sem quebras de linha.";

const SHORT_NAME: &str =
    "Informe um nome curto de 1 a 20 caracteres, sem quebras de linha.";

const ICON: &str = "Envie icon como null ou como um objeto com upload.";

const FORMAT: &str = "Envie o ícone em PNG, WebP ou JPEG.";

const SQUARE: &str = "O ícone precisa ser quadrado.";

const RANGE: &str = "O ícone precisa ter de 192 a 1024 pixels de lado.";

const SVG: &[u8] =
    b"<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'/>";

pub(super) fn refusals(site: &Site, viewers: &Viewers) {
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

pub(super) fn validation(site: &Site, admin: &Session) {
    let before = identity(site);
    let auth = headers(admin);

    for (body, message) in [
        (json!({}), SHAPE),
        (json!({ "title": "Atlas" }), SHAPE),
        (json!({ "name": " " }), NAME),
        (json!({ "name": "a".repeat(61) }), NAME),
        (json!({ "shortName": "a".repeat(21) }), SHORT_NAME),
        (json!({ "icon": "atlas.png" }), ICON),
        (json!({ "icon": data_url("image/png", SVG) }), FORMAT),
        (json!({ "icon": upload(&png(256, 200)) }), SQUARE),
        (json!({ "icon": upload(&png(128, 128)) }), RANGE),
    ] {
        let response = site.write("PATCH", ADMIN, &auth, &body);
        let error = refused(response, 400, "INVALID_INPUT", message);

        assert_eq!(error["message"], message);
    }

    oversized(site, admin);
    assert_eq!(identity(site), before);
}

fn oversized(site: &Site, admin: &Session) {
    let auth = headers(admin);
    let mut heavy = png(256, 256);

    heavy.resize(512 * 1024 + 1, 0);

    let icon = site.write("PATCH", ADMIN, &auth, json!({ "icon": upload(&heavy) }));
    let body = site.write(
        "PATCH",
        ADMIN,
        &auth,
        json!({ "name": "a".repeat(800_000) }),
    );
    let error = refused(icon, 413, "PAYLOAD_TOO_LARGE", "icon over 512 KB");

    assert_eq!(error["message"], "O ícone pode ter no máximo 512 KB.");
    refused(body, 413, "PAYLOAD_TOO_LARGE", "body over the limit");
}
