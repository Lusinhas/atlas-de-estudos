use serde_json::json;

use atlas_infrastructure::{
    crypto::{hash, random},
    data::store::Db,
};
use atlas_interface::response::Result;

pub(in super::super) fn valid_token(token: &str) -> bool {
    token.len() == 64
        && token
            .bytes()
            .all(|byte| byte.is_ascii_hexdigit() && !byte.is_ascii_uppercase())
}

pub(super) async fn pending(db: &Db, address: &str) -> Result<Option<String>> {
    let result = db.one(
        "SELECT id FROM student_users WHERE email=? AND disabled=0 AND email_verified=0",
        &[json!(address)],
    ).await?;

    Ok(result.and_then(|row| row["id"].as_str().map(str::to_owned)))
}

pub(super) async fn issue(
    db: &Db,
    id: &str,
    address: &str,
    verification: Option<bool>,
) -> Result<Option<(String, String)>> {
    let plain = random(32);
    let digest = hash(plain.as_bytes());
    let created = db
        .one(
            "INSERT INTO student_verifications(token_hash,student_id,expires_at)
         SELECT ?1,id,unixepoch()+1800 FROM student_users
         WHERE id=?2 AND email=?3 AND disabled=0 AND email_verified=0
         AND EXISTS (
             SELECT 1 FROM student_settings
             WHERE id=1 AND coalesce(?4,email_verification_required)=1
         ) RETURNING student_id",
            &[
                json!(digest),
                json!(id),
                json!(address),
                json!(verification),
            ],
        )
        .await?;

    Ok(created.map(|_| (plain, digest)))
}

pub(super) async fn discard(db: &Db, digest: String) -> Result<()> {
    db.run(
        "DELETE FROM student_verifications WHERE token_hash=?",
        &[json!(digest)],
    )
    .await
}
