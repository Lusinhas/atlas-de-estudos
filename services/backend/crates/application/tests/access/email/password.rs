use serde_json::json;

use crate::access::{credentials, login};
use crate::host::{Site, json_body};

pub(super) fn rotate_password(site: &Site, email: &str, full: &str) {
    let second = login(site, email, false);
    let active = [("cookie", full)];
    let revoke = "/api/student/password";
    let replacement = " Chá e leitura à luz da manhã ";
    let invalid = json!({"currentPassword":"incorrect","newPassword":replacement});
    let refused = site.write("POST", revoke, &active, invalid);
    assert_eq!(refused.status(), 401);
    assert_eq!(site.get("/api/catalog", &active).status(), 200);

    let weak = json!({"currentPassword":site.settings.password,"newPassword":email});
    let refused = site.write("POST", revoke, &active, weak);
    assert_eq!(refused.status(), 400);
    assert_eq!(json_body(refused)["error"]["code"], "PASSWORD_POLICY");
    assert_eq!(site.get("/api/catalog", &active).status(), 200);

    let body =
        json!({"currentPassword":site.settings.password,"newPassword":replacement});
    let changed = site.write("POST", revoke, &active, body);
    assert_eq!(changed.status(), 200);
    assert!(
        changed.headers()["set-cookie"]
            .to_str()
            .unwrap()
            .contains("Max-Age=0")
    );
    assert_eq!(site.get("/api/catalog", &active).status(), 401);
    assert_eq!(
        site.get("/api/catalog", &[("cookie", &second)]).status(),
        401
    );

    let login = "/api/student/login";
    let old = credentials(site, email);
    assert_eq!(site.write("POST", login, &[], old).status(), 401);
    let updated = json!({"email":email,"password":replacement});
    assert_eq!(site.write("POST", login, &[], updated).status(), 200);
    let trimmed = json!({"email":email,"password":replacement.trim()});
    assert_eq!(site.write("POST", login, &[], trimmed).status(), 401);
}
