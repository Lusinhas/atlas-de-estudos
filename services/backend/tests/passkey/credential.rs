use ciborium::Value as Cbor;
use ed25519_dalek::{Signer, SigningKey};
use serde_json::{Value, json};
use sha2::{Digest, Sha256};

use super::super::response::encode;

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
    let signed = [auth.as_slice(), Sha256::digest(client.as_bytes()).as_ref()].concat();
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
