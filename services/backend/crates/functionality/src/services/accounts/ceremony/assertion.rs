use passkey_auth::{
    AuthenticationState, CosePublicKey, CredentialId, PasskeyCredential,
};
use serde_json::{Value, json};

use crate::services::accounts::ceremony::response::{decode, unpack};
use crate::services::accounts::passkey::origin::Origin;
use atlas_interface::response::{Failure, Result};

pub(crate) fn verify(
    student: &str,
    origin: &Origin,
    challenge: &Value,
    credential: &Value,
    stored: &Value,
) -> Result<Value> {
    let key = restore(stored)?;
    let response = unpack(credential)?;
    let state = AuthenticationState {
        challenge: crate::services::accounts::ceremony::challenge(challenge)?,
        user_handle: Some(student.as_bytes().to_vec()),
        allow_credentials: vec![key.id.clone()],
        created_at: 0,
    };
    let verified = crate::services::accounts::ceremony::verifier(origin)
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

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::{Value, json};

    use super::verify;
    use crate::services::accounts::passkey::origin::Origin;
    use atlas_interface::response::Result;

    fn login(data: &Value) -> Result<Value> {
        let origin = Origin {
            rp: "atlas.example".into(),
            value: data["origin"].as_str().unwrap().into(),
        };

        verify(
            data["student"].as_str().unwrap(),
            &origin,
            &data["challenge"],
            &data["assertion"],
            &data["stored"],
        )
    }

    #[test]
    fn accepts_an_assertion_with_a_legacy_credential_record() {
        let data = credential::sample();
        let updated = login(&data).unwrap();

        assert_eq!(updated["publicKey"], data["stored"]["publicKey"]);
        assert_eq!(updated["id"], data["stored"]["id"]);
        assert_eq!(updated["transports"], data["stored"]["transports"]);
        assert!(updated["backupEligible"].is_boolean());
        assert!(updated["counter"].as_u64() > data["stored"]["counter"].as_u64());

        let mut replay = data;
        replay["stored"] = updated;
        assert!(login(&replay).is_err());
    }

    #[test]
    fn requires_the_expected_account_origin_challenge_and_signature() {
        let paths = [
            "/student",
            "/origin",
            "/challenge",
            "/assertion/rawId",
            "/assertion/type",
            "/assertion/response/signature",
            "/stored/publicKey",
        ];

        for path in paths {
            let mut data = credential::sample();
            *data.pointer_mut(path).unwrap() = json!("AQID");

            assert!(login(&data).is_err(), "{path}");
        }
    }

    mod credential {
        use ciborium::Value as Cbor;
        use ed25519_dalek::{Signer, SigningKey};
        use serde_json::{Value, json};
        use sha2::{Digest, Sha256};

        use crate::services::accounts::ceremony::response::encode;

        pub(super) fn sample() -> Value {
            let mut seed = [0; 32];
            getrandom::fill(&mut seed).expect("test entropy");
            let key = SigningKey::from_bytes(&seed);
            let challenge = passkey_auth::Challenge::random().to_b64url();
            let id = passkey_auth::Challenge::random().to_b64url();
            let origin = "https://atlas.example";
            let student = "test-student";
            let client = json!({
                "type": "webauthn.get",
                "challenge": challenge,
                "origin": origin
            })
            .to_string();

            let mut auth = Sha256::digest(b"atlas.example").to_vec();
            auth.push(0x05);
            auth.extend_from_slice(&2u32.to_be_bytes());
            let signed =
                [auth.as_slice(), Sha256::digest(client.as_bytes()).as_ref()].concat();
            let signature = key.sign(&signed);

            json!({
                "origin": origin,
                "student": student,
                "challenge": challenge,
                "stored": {
                    "id": id,
                    "publicKey": public_key(&key),
                    "counter": 1,
                    "transports": ["internal"]
                },
                "assertion": {
                    "type": "public-key",
                    "id": id,
                    "rawId": id,
                    "response": {
                        "authenticatorData": encode(&auth),
                        "clientDataJSON": encode(client.as_bytes()),
                        "signature": encode(&signature.to_bytes()),
                        "userHandle": encode(student.as_bytes())
                    }
                }
            })
        }

        fn public_key(key: &SigningKey) -> String {
            let point = key.verifying_key().to_bytes().to_vec();
            let cose = Cbor::Map(vec![
                (1.into(), 1.into()),
                (3.into(), (-8).into()),
                ((-1).into(), 6.into()),
                ((-2).into(), Cbor::Bytes(point)),
            ]);
            let mut bytes = Vec::new();
            ciborium::into_writer(&cose, &mut bytes).expect("COSE public key");

            encode(&bytes)
        }
    }
}
