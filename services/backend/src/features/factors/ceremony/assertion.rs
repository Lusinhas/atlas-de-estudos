use passkey_auth::{
    AuthenticationState, CosePublicKey, CredentialId, PasskeyCredential,
};
use serde_json::{Value, json};

use super::super::http::Origin;
use super::response::{decode, unpack};
use crate::transport::response::{Failure, Result};

pub(in crate::features::factors) fn verify(
    student: &str,
    origin: &Origin,
    challenge: &Value,
    credential: &Value,
    stored: &Value,
) -> Result<Value> {
    let key = restore(stored)?;
    let response = unpack(credential)?;
    let state = AuthenticationState {
        challenge: super::challenge(challenge)?,
        user_handle: Some(student.as_bytes().to_vec()),
        allow_credentials: vec![key.id.clone()],
        created_at: 0,
    };
    let verified = super::verifier(origin)
        .finish_authentication(&state, &response, &key)
        .map_err(|_| Failure::denied())?;

    let mut updated = stored.clone();
    updated["counter"] = json!(verified.new_counter);
    updated["backupEligible"] = json!(verified.backup_eligible);
    updated["backupState"] = json!(verified.backup_state);

    Ok(updated)
}

fn restore(stored: &Value) -> Result<PasskeyCredential> {
    let id = stored["id"].as_str().ok_or_else(Failure::denied)?;
    let material = stored["publicKey"].as_str().ok_or_else(Failure::denied)?;
    let counter = stored["counter"].as_u64().ok_or_else(Failure::denied)?;
    let mut key = PasskeyCredential::new(
        CredentialId(decode(id)?),
        CosePublicKey(decode(material)?),
        u32::try_from(counter).map_err(|_| Failure::denied())?,
    );
    key.backup_eligible = stored["backupEligible"].as_bool();

    Ok(key)
}
