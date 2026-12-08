mod change;
mod locker;
pub(super) mod store;

pub(crate) use change::{Change, changes};
pub(crate) use locker::Locker;
pub(crate) use store::Store;
pub use store::purge;

pub(crate) const BODY: usize = 1_048_576;
pub(crate) const RECORDS: usize = 100;
pub(crate) const PAYLOAD: usize = 65_536;
pub(crate) const QUOTA_BYTES: u64 = 8_388_608;
pub(crate) const QUOTA_RECORDS: u64 = 10_000;
pub(crate) const QUOTA_ROWS: u64 = 20_000;
pub(crate) const PAGE_BYTES: usize = 2_000_000;

pub(crate) fn now() -> u64 {
    worker::Date::now().as_millis()
}
