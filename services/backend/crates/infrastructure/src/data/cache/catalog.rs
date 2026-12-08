use std::future::Future;
use std::sync::Mutex;
use std::sync::atomic::{AtomicU64, Ordering};

use serde_json::Value;

use super::{LIFETIME, now};
use crate::data::store::Store;
use atlas_interface::response::Failure;

const REVISION: &str = "SELECT version FROM export_revision WHERE id = 1";

static GENERATION: AtomicU64 = AtomicU64::new(0);

struct Entry {
    generation: u64,
    checked: u64,
    revision: Value,
    value: Value,
}

pub struct Catalog(Mutex<Option<Entry>>);

impl Default for Catalog {
    fn default() -> Self {
        Self::new()
    }
}

impl Catalog {
    pub const fn new() -> Self {
        Self(Mutex::new(None))
    }

    pub async fn read<F, Next>(&self, db: &Store, compute: F) -> Result<Value, Failure>
    where
        F: FnOnce() -> Next,
        Next: Future<Output = Result<Value, Failure>>,
    {
        let moment = now();

        if let Some(value) = self.fresh(moment, None) {
            return Ok(value);
        }

        let revision = db.one(REVISION, &[]).await?["version"].clone();

        if let Some(value) = self.fresh(moment, Some(&revision)) {
            return Ok(value);
        }

        let value = compute().await?;

        self.store(moment, revision, value.clone());

        Ok(value)
    }

    fn fresh(&self, moment: u64, revision: Option<&Value>) -> Option<Value> {
        let mut slot = self.0.lock().ok()?;
        let entry = slot.as_mut()?;

        if entry.generation != GENERATION.load(Ordering::Relaxed) {
            return None;
        }

        let recent = moment >= entry.checked && moment - entry.checked < LIFETIME;
        let current = revision.is_some_and(|revision| *revision == entry.revision);

        if current {
            entry.checked = moment;
        }

        (recent || current).then(|| entry.value.clone())
    }

    fn store(&self, checked: u64, revision: Value, value: Value) {
        if let Ok(mut slot) = self.0.lock() {
            *slot = Some(Entry {
                generation: GENERATION.load(Ordering::Relaxed),
                checked,
                revision,
                value,
            });
        }
    }
}

pub fn changed() {
    GENERATION.fetch_add(1, Ordering::Relaxed);
}
