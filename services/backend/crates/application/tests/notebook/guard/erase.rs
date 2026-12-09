use serde_json::json;

use crate::host::{Site, json_body};
use crate::notebook::{Accounts, pull, push};

pub(crate) fn wipe(site: &Site, accounts: &Accounts) {
    let kept = json!([{"id": "e", "collection": "progress", "payload": {"done": 1}}]);

    assert_eq!(push(site, &accounts.editor, kept).status(), 200);

    let before = pull(site, &accounts.student, "");
    let cursor = before["nextCursor"].as_str().unwrap().to_owned();
    let headers = [("cookie", accounts.student.as_str())];
    let erased = site.write("DELETE", "/api/notebook", &headers, json!(null));

    assert_eq!(erased.status(), 200);
    assert_eq!(json_body(erased), json!({"ok": true}));

    let after = pull(site, &accounts.student, &format!("?cursor={cursor}"));
    let records = after["records"].as_array().unwrap();

    assert_eq!(records.len(), before["records"].as_array().unwrap().len());
    assert!(records.iter().all(|record| record["deleted"] == true));
    assert!(records.iter().all(|record| record["payload"].is_null()));

    let fresh = json!([{"id": "a", "collection": "note", "payload": 1}]);
    let stale = json_body(push(site, &accounts.student, fresh));

    assert_eq!(stale["conflicts"][0]["deleted"], true);

    let other = pull(site, &accounts.editor, "");

    assert_eq!(other["records"][0]["payload"], json!({"done": 1}));
}
