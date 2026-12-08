mod changes;
mod live;
mod receipt;
mod store;

use super::records::Locker;

const KEY: &str = "000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f";

fn locker(student: &str) -> Locker {
    Locker::with_key(KEY, student).unwrap()
}
