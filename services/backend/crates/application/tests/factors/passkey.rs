use serde_json::json;

use super::{code, methods, post};
use crate::host::{Site, json_body};

pub(super) fn ceremony(site: &Site, cookie: &str) {
    let password = site.settings.password.as_str();
    let nameless = json!({"password": password});
    let unnamed = post(site, cookie, "/passkeys/start", nameless);

    assert_eq!(code(unnamed), (400, json!("INVALID_INPUT")));

    let body = json!({"password": password, "label": "Chave do notebook"});
    let started = post(site, cookie, "/passkeys/start", body);

    assert_eq!(started.status(), 200);

    let options = json_body(started)["publicKey"].clone();

    assert!(!options["challenge"].as_str().unwrap().is_empty());
    assert_eq!(options["rp"]["id"], "127.0.0.1");

    let forged = json!({"credential": {"id": "forjada", "type": "public-key"}});
    let refused = post(site, cookie, "/passkeys/finish", forged.clone());

    assert_eq!(code(refused), (401, json!("UNAUTHORIZED")));

    let replay = post(site, cookie, "/passkeys/finish", forged.clone());
    let unconfirmed = post(site, cookie, "/passkeys/confirm", forged);

    assert_eq!(code(replay), (401, json!("UNAUTHORIZED")));
    assert_eq!(code(unconfirmed), (401, json!("UNAUTHORIZED")));
    assert_eq!(methods(site, cookie)["passkeys"], json!([]));

    let absent = json!({"password": password, "method": "passkey", "id": "ausente"});
    let missing = post(site, cookie, "/remove", absent);

    assert_eq!(code(missing), (403, json!("MFA_REAUTH_REQUIRED")));
}
