mod areas;
mod courses;
mod public;
mod stages;

use base64::{Engine, engine::general_purpose::STANDARD};
use serde_json::Value;

use crate::contracts::Session;
use crate::host::{Response, Site, json_body};

const BOTH: &str = "Use um ícone predefinido ou uma imagem própria, não os dois.";
const PRESET: &str = "Escolha um dos ícones predefinidos.";
const MISSING: &str = "A imagem do ícone não foi encontrada.";
const RASTER: &str = "O ícone precisa ser uma imagem PNG, JPEG ou WebP.";
const SLUG: &str =
    "Use no identificador letras sem acento, números, hífens ou sublinhados.";
const PNG: &str = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

pub fn verify(site: &Site, session: &Session) {
    let auth = [
        ("cookie", session.cookies.as_str()),
        ("x-csrf-token", session.csrf.as_str()),
    ];
    let area = areas::verify(site, &auth);
    let image = upload(site, &auth);
    let course = courses::verify(site, &auth, &area, &image);

    stages::verify(site, &auth, &course);
    public::verify(site, &auth, &image);
}

fn upload(site: &Site, auth: &[(&str, &str)]) -> String {
    let engine = STANDARD;
    let bytes = engine.decode(PNG).unwrap();
    let response = site.upload("/api/admin/assets", auth, "Frasco", &bytes);

    assert_eq!(response.status(), 201);
    let body = json_body(response);

    assert_eq!(body["item"]["mime"], "image/png");
    body["id"].as_str().unwrap().to_owned()
}

fn refused(response: Response, status: u16, message: &str) {
    assert_eq!(response.status(), status, "{message}");

    let body = json_body(response);
    let code = if status == 400 {
        "INVALID_INPUT"
    } else {
        "CONFLICT"
    };

    assert_eq!(body["error"]["code"], code);
    assert_eq!(body["error"]["message"], message);
}

fn item(site: &Site, auth: &[(&str, &str)], path: &str) -> Value {
    let response = site.get(path, auth);

    assert_eq!(response.status(), 200, "{path}");
    json_body(response)["item"].clone()
}

fn merged(mut base: Value, change: &Value) -> Value {
    let fields = change.as_object().unwrap().clone();

    base.as_object_mut().unwrap().extend(fields);
    base
}
