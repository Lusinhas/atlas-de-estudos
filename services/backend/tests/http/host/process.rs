use std::io::{BufRead, Write};
use std::process::{self, Stdio};
use std::thread;
use std::time::Duration;

use super::Site;

pub struct Fixture(process::Child);

impl Fixture {
    pub fn start() -> (Self, Site) {
        let bun = std::env::var_os("BUN").unwrap_or_else(|| "bun".into());
        let root = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
        let child = process::Command::new(bun)
            .arg("tests/support/http.ts")
            .current_dir(root)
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
        let (send, receive) = std::sync::mpsc::channel();
        thread::spawn(move || {
            let mut frame = String::new();
            let read = std::io::BufReader::new(output).read_line(&mut frame);
            let _ = send.send(read.map(|_| frame));
        });

        receive
            .recv_timeout(Duration::from_secs(90))
            .expect("local Workers did not start within 90 seconds")
            .expect("read the private fixture pipe")
    }

    fn stop(&mut self) -> bool {
        drop(self.0.stdin.take());

        let started = std::time::Instant::now();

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
