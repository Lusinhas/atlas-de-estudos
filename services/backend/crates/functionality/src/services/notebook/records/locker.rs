use serde_json::{Value, json};

use crate::models::notebook::Change;
use atlas_infrastructure::crypto::Cipher;
use atlas_interface::response::{Failure, Result};

const SECRET: &str = "ATLAS_NOTEBOOK_KEY";

pub(crate) struct Locker {
    cipher: Cipher,
    student: String,
}

impl Locker {
    pub(crate) fn open(env: &worker::Env, student: &str) -> Result<Self> {
        let secret = env.secret(SECRET).map_err(|_| unavailable())?;

        Self::with_key(&secret.to_string(), student)
    }

    pub(crate) fn with_key(secret: &str, student: &str) -> Result<Self> {
        let cipher = Cipher::from_hex(secret).ok_or_else(unavailable)?;

        Ok(Self {
            cipher,
            student: student.to_owned(),
        })
    }

    pub(crate) fn seal(&self, change: &Change) -> Result<Option<String>> {
        let Some(payload) = &change.payload else {
            return Ok(None);
        };
        let plain = payload.to_string();
        let sealed = self
            .cipher
            .seal(&self.context(&change.id), plain.as_bytes());

        sealed.map(Some).ok_or_else(unavailable)
    }

    pub(crate) fn reveal(&self, id: &str, stored: &Value) -> Result<Value> {
        let Some(sealed) = stored.as_str() else {
            return Ok(Value::Null);
        };
        let plain = self
            .cipher
            .open(&self.context(id), sealed)
            .ok_or_else(unavailable)?;

        serde_json::from_slice(&plain).map_err(|_| unavailable())
    }

    pub(crate) fn entry(&self, row: &Value) -> Result<Value> {
        let id = row["id"].as_str().unwrap_or_default();

        Ok(json!({
            "id": id,
            "collection": row["collection"],
            "payload": self.reveal(id, &row["payload"])?,
            "version": row["version"],
            "updatedAt": row["updatedAt"],
            "deleted": row["deleted"] == 1
        }))
    }

    fn context(&self, id: &str) -> String {
        format!("atlas:notebook:v1:{}:{id}", self.student)
    }
}

fn unavailable() -> Failure {
    Failure(
        503,
        "NOTEBOOK_UNAVAILABLE",
        "O caderno está temporariamente indisponível.",
    )
}
