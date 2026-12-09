use serde_json::{Value, json};

use crate::models::notebook::Change;
use atlas_infrastructure::services::crypto::Cipher;
use atlas_interface::models::{Failure, Result};
use worker::Env;

const SECRET: &str = "ATLAS_NOTEBOOK_KEY";

pub(crate) struct Locker {
    cipher: Cipher,
    student: String,
}

impl Locker {
    pub(crate) fn open(env: &Env, student: &str) -> Result<Self> {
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

#[cfg(all(test, not(target_arch = "wasm32")))]
pub(crate) mod tests {
    use serde_json::{Value, json};

    use super::Locker;
    use crate::services::notebook::records::change::tests::one;

    const KEY: &str =
        "000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f";

    pub(crate) fn locker(student: &str) -> Locker {
        Locker::with_key(KEY, student).unwrap()
    }

    #[test]
    fn sealed_payloads_open_only_for_the_same_account_and_record() {
        let owner = locker("aluno-1");
        let change = one(json!({
            "id": "note:1",
            "collection": "note",
            "payload": {"text": "segredo"}
        }))
        .unwrap();
        let sealed = json!(owner.seal(&change).unwrap().unwrap());

        assert!(!sealed.as_str().unwrap().contains("segredo"));
        assert_eq!(owner.reveal("note:1", &sealed).unwrap()["text"], "segredo");
        assert_eq!(owner.reveal("note:1", &Value::Null).unwrap(), Value::Null);
        assert_eq!(owner.reveal("note:2", &sealed).unwrap_err().0, 503);
        assert_eq!(
            locker("aluno-2").reveal("note:1", &sealed).unwrap_err().0,
            503
        );
    }

    #[test]
    fn an_invalid_server_key_makes_the_notebook_unavailable() {
        for key in ["", "abc", &"0".repeat(62), &"z".repeat(64)] {
            let failure = Locker::with_key(key, "aluno").err().unwrap();

            assert_eq!((failure.0, failure.1), (503, "NOTEBOOK_UNAVAILABLE"));
        }
    }
}
