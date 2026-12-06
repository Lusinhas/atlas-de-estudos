use passkey_auth::Challenge;
use serde_json::{Value, json};

use super::super::http::Origin;
use super::response::encode;
use crate::features::student::session::Identity;

pub(in crate::features::factors) fn registration(
    origin: &Origin,
    student: &Identity,
    ids: Vec<Value>,
) -> Value {
    let algorithms: Vec<_> = super::verifier(origin)
        .allowed_algs()
        .iter()
        .map(|alg| json!({"type": "public-key", "alg": alg}))
        .collect();

    json!({
        "challenge": Challenge::random().to_b64url(),
        "rp": {
            "id": origin.rp,
            "name": "Atlas de Estudos"
        },
        "user": {
            "id": encode(student.id.as_bytes()),
            "name": student.email,
            "displayName": student.email
        },
        "pubKeyCredParams": algorithms,
        "timeout": 60_000,
        "excludeCredentials": descriptors(ids),
        "authenticatorSelection": {
            "residentKey": "preferred",
            "userVerification": "required"
        },
        "attestation": "none",
        "extensions": {"credProps": true}
    })
}

pub(in crate::features::factors) fn authentication(
    origin: &Origin,
    ids: Vec<Value>,
) -> Value {
    json!({
        "challenge": Challenge::random().to_b64url(),
        "rpId": origin.rp,
        "timeout": 60_000,
        "allowCredentials": descriptors(ids),
        "userVerification": "required"
    })
}

fn descriptors(ids: Vec<Value>) -> Vec<Value> {
    ids.into_iter()
        .map(|row| json!({"type": "public-key", "id": row["id"]}))
        .collect()
}
