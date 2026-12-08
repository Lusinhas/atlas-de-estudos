use std::sync::Mutex;

use serde_json::Value;

pub struct Memo {
    lifetime: u64,
    slot: Mutex<Option<(u64, Value)>>,
}

impl Memo {
    pub const fn new(lifetime: u64) -> Self {
        Self {
            lifetime,
            slot: Mutex::new(None),
        }
    }

    pub fn get(&self, now: u64) -> Option<Value> {
        let slot = self.slot.lock().ok()?;
        let (stored, value) = slot.as_ref()?;

        (now >= *stored && now - stored < self.lifetime).then(|| value.clone())
    }

    pub fn put(&self, now: u64, value: Value) {
        if let Ok(mut slot) = self.slot.lock() {
            *slot = Some((now, value));
        }
    }

    pub fn clear(&self) {
        if let Ok(mut slot) = self.slot.lock() {
            *slot = None;
        }
    }
}

pub fn now() -> u64 {
    worker::Date::now().as_millis()
}
