use std::sync::Mutex;

use serde_json::Value;
use worker::Date;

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
    Date::now().as_millis()
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::json;

    use super::Memo;

    #[test]
    fn a_memo_answers_within_its_lifetime_and_forgets_on_clear() {
        let memo = Memo::new(10_000);

        assert_eq!(memo.get(1_000), None);

        memo.put(1_000, json!({"accessRequired": true}));

        assert_eq!(memo.get(1_000), Some(json!({"accessRequired": true})));
        assert_eq!(memo.get(10_999), Some(json!({"accessRequired": true})));
        assert_eq!(memo.get(11_000), None);
        assert_eq!(memo.get(999), None);

        memo.clear();

        assert_eq!(memo.get(1_000), None);
    }
}
