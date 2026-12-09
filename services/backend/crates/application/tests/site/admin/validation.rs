use serde_json::json;

use crate::site::{ADMIN, data_url, headers, identity, png, refused, upload};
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

pub(crate) fn validation(site: &Site, admin: &Session) {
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
