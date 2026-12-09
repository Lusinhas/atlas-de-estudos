use std::env;
use std::io::{BufRead, BufReader, Write};
use std::process::{self, Stdio};
use std::sync::mpsc;
use std::thread;
use std::time::{Duration, Instant};

use super::Site;

pub struct Fixture(process::Child);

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

    pub fn finish(mut self) {
        assert!(self.stop(), "local fixture failed to shut down cleanly");
    }

    fn handshake(&mut self) -> String {
        let input = self.0.stdin.as_mut().unwrap();
        input.write_all(b"start\n").expect("start the fixture");

        let output = self.0.stdout.take().unwrap();
        let (send, receive) = mpsc::channel();
        thread::spawn(move || {
            let mut frame = String::new();
            let read = BufReader::new(output).read_line(&mut frame);
            let _ = send.send(read.map(|_| frame));
        });

        receive
            .recv_timeout(Duration::from_secs(90))
            .expect("local Workers did not start within 90 seconds")
            .expect("read the private fixture pipe")
    }

    fn stop(&mut self) -> bool {
        drop(self.0.stdin.take());

        let started = Instant::now();

        while started.elapsed() < Duration::from_secs(15) {
            if let Ok(Some(status)) = self.0.try_wait() {
                return status.success();
            }

            thread::sleep(Duration::from_millis(50));
        }

        let _ = self.0.kill();
        let _ = self.0.wait();
        false
    }
}

impl Drop for Fixture {
    fn drop(&mut self) {
        if self.0.stdin.is_some() {
            self.stop();
        }
    }
}
