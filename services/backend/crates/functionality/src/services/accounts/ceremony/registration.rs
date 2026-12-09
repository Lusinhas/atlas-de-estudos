use passkey_auth::{RegistrationResponse, RegistrationState};
use serde_json::{Value, json};

use crate::services::accounts::ceremony::response::{encode, unpack};
use crate::services::accounts::passkey::origin::Origin;
use atlas_interface::response::{Failure, Result};

pub(crate) fn register(
    origin: &Origin,
    student: &str,
    challenge: &Value,
    credential: &Value,
) -> Result<Value> {
    let response: RegistrationResponse = unpack(credential)?;
    let state = RegistrationState {
        challenge: crate::services::accounts::ceremony::challenge(challenge)?,
        user_id: student.as_bytes().to_vec(),
        created_at: 0,
    };
    let key = crate::services::accounts::ceremony::verifier(origin)
        .finish_registration(&state, &response)
        .map_err(|_| Failure::denied())?;
    let id = key.id.to_b64url();

    if id != response.id {
        return Err(Failure::denied());
    }

    Ok(json!({
        "id": id,
        "publicKey": encode(key.public_key_cose.as_bytes()),
        "counter": key.counter,
        "transports": key.transports,
        "backupEligible": key.backup_eligible,
        "backupState": key.backup_state
    }))
}
