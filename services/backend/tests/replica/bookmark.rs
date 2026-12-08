use axum::http::{HeaderMap, Method};

use super::super::{constraint, valid};

const BOOKMARK: &str = "00000085-0000024c-00004c6d-8e61117bf38d7adb71b934ebbf891683";

fn headers(cookie: &str) -> HeaderMap {
    let mut headers = HeaderMap::new();

    headers.insert("cookie", cookie.parse().unwrap());
    headers
}

#[test]
fn a_saved_bookmark_anchors_reads_and_writes() {
    let cookie = format!("atlas_student_session=x; atlas_bookmark={BOOKMARK}");

    assert_eq!(constraint(&Method::GET, &headers(&cookie)), BOOKMARK);
    assert_eq!(constraint(&Method::POST, &headers(&cookie)), BOOKMARK);
}

#[test]
fn without_a_valid_bookmark_writes_go_to_the_primary() {
    let forged = headers("atlas_bookmark=../../x; other=1");

    assert_eq!(
        constraint(&Method::GET, &HeaderMap::new()),
        "first-unconstrained"
    );
    assert_eq!(
        constraint(&Method::PATCH, &HeaderMap::new()),
        "first-primary"
    );
    assert_eq!(constraint(&Method::GET, &forged), "first-unconstrained");
    assert_eq!(constraint(&Method::DELETE, &forged), "first-primary");
    assert!(valid(BOOKMARK));
    assert!(!valid(""));
    assert!(!valid(&"a".repeat(129)));
    assert!(!valid("first primary"));
}
