mod admin;
mod changes;
mod icon;
mod public;

use base64::{Engine, engine::general_purpose::STANDARD};
use serde_json::{Value, json};
use sha2::{Digest, Sha256};

use crate::{
    contracts::Session,
    host::{Fixture, Response, Site, json_body},
};

const ADMIN: &str = "/api/admin/site";

const PUBLIC: &str = "/api/site";

struct Viewers {
    student: String,
    editor: Session,
    admin: Session,
}

#[test]
fn administrators_rename_the_site_and_replace_its_icon() {
    let (fixture, site) = Fixture::restricted(false);
    let viewers = Viewers::sign_in(&site);

    public::defaults(&site, &viewers.admin);
    admin::refusals(&site, &viewers);
    admin::validation(&site, &viewers.admin);
    changes::rename(&site, &viewers.admin);
    icon::lifecycle(&site, &viewers.admin);
    changes::restore(&site, &viewers.admin);
    changes::history(&site, &viewers.admin);
    fixture.finish();
}

#[test]
fn open_installations_keep_the_identity_in_public_caches() {
    let (fixture, site) = Fixture::access("0");

    public::open(&site);
    fixture.finish();
}

impl Viewers {
    fn sign_in(site: &Site) -> Self {
        let accounts = site.settings.student.as_ref().unwrap();

        Self {
            student: format!("atlas_student_session={}", accounts.session),
            editor: crate::roles::panel(site, &accounts.publisher, "editor"),
            admin: crate::roles::panel(site, &accounts.admin, "admin"),
        }
    }
}

fn headers(session: &Session) -> [(&str, &str); 2] {
    [
        ("cookie", session.cookies.as_str()),
        ("x-csrf-token", session.csrf.as_str()),
    ]
}

fn change(site: &Site, session: &Session, body: Value) -> Value {
    let response = site.write("PATCH", ADMIN, &headers(session), &body);

    assert_eq!(response.status(), 200, "{body}");
    json_body(response)
}

fn identity(site: &Site) -> Value {
    let response = site.get(PUBLIC, &[]);

    assert_eq!(response.status(), 200);
    json_body(response)
}

fn refused(response: Response, status: u16, code: &str, label: &str) -> Value {
    assert_eq!(response.status(), status, "{label}");

    let error = json_body(response)["error"].clone();

    assert_eq!(error["code"], code, "{label}");
    error
}

fn png(width: u32, height: u32) -> Vec<u8> {
    let mut bytes = b"\x89PNG\r\n\x1a\n\0\0\0\x0dIHDR".to_vec();

    bytes.extend(width.to_be_bytes());
    bytes.extend(height.to_be_bytes());
    bytes.extend([8, 6, 0, 0, 0, 0, 0, 0, 0]);
    bytes.extend(b"\0\0\0\0IEND\xaeB`\x82");
    bytes
}

fn webp(side: u32) -> Vec<u8> {
    let bits = (side - 1) | ((side - 1) << 14);
    let mut bytes = b"RIFF".to_vec();

    bytes.extend(17_u32.to_le_bytes());
    bytes.extend(b"WEBPVP8L");
    bytes.extend(5_u32.to_le_bytes());
    bytes.push(0x2F);
    bytes.extend(bits.to_le_bytes());
    bytes
}

fn upload(bytes: &[u8]) -> Value {
    json!({ "upload": STANDARD.encode(bytes) })
}

fn data_url(mime: &str, bytes: &[u8]) -> Value {
    json!({ "upload": format!("data:{mime};base64,{}", STANDARD.encode(bytes)) })
}

fn key(bytes: &[u8], extension: &str) -> String {
    format!("{}.{extension}", hex::encode(Sha256::digest(bytes)))
}
