use std::env;
use std::process::{self, Stdio};

use crate::host::Site;

pub struct Fixture(pub(super) process::Child);

impl Fixture {
    pub fn start() -> (Self, Site) {
        Self::launch(false, false, "none", "", "", "", false)
    }

    pub fn restricted(verify_email: bool) -> (Self, Site) {
        Self::launch(true, verify_email, "none", "", "", "", false)
    }

    pub fn registration(verify_email: bool, value: &str) -> (Self, Site) {
        Self::launch(true, verify_email, "none", value, "", "", false)
    }

    pub fn access(value: &str) -> (Self, Site) {
        Self::launch(true, false, "none", "", value, "", false)
    }

    pub fn persisted_open_catalog(value: &str, verify_email: bool) -> (Self, Site) {
        Self::launch(true, verify_email, "none", "", value, "", true)
    }

    pub fn email(value: &str, verify_email: bool) -> (Self, Site) {
        Self::launch(true, verify_email, "none", "", "", value, false)
    }

    pub fn recovery() -> (Self, Site) {
        Self::launch(true, false, "enabled", "", "", "", false)
    }

    pub fn recovery_without_sender() -> (Self, Site) {
        Self::launch(true, false, "disabled", "", "", "", false)
    }

    fn launch(
        restricted: bool,
        verify_email: bool,
        recovery: &str,
        registration: &str,
        access: &str,
        verification: &str,
        stored_open: bool,
    ) -> (Self, Site) {
        let bun = env::var_os("BUN").unwrap_or_else(|| "bun".into());
        let child = process::Command::new(bun)
            .arg("tests/suites/platform/hosting/http.ts")
            .env("ATLAS_TEST_RESTRICTED", if restricted { "1" } else { "0" })
            .env(
                "ATLAS_TEST_VERIFY_EMAIL",
                if verify_email { "1" } else { "0" },
            )
            .env("ATLAS_TEST_PASSWORD_RESET", recovery)
            .env("ATLAS_STUDENT_REGISTRATION_OPEN", registration)
            .env("ATLAS_STUDENT_ACCESS_REQUIRED", access)
            .env("ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED", verification)
            .env(
                "ATLAS_TEST_STORED_OPEN",
                if stored_open { "1" } else { "0" },
            )
            .current_dir("../../../..")
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .spawn()
            .expect("start the local Workers with Bun");
        let mut fixture = Self(child);
        let frame = fixture.handshake();

        (fixture, Site::from_frame(&frame))
    }
}
