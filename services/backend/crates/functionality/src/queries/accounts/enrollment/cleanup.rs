use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub async fn cleanup(db: &Db) -> Result<()> {
    db.commit(vec![
        db.sql(
            "DELETE FROM student_password_resets WHERE token_hash IN (
                SELECT token_hash FROM student_password_resets WHERE expires_at<=unixepoch()
                ORDER BY expires_at LIMIT 500
            )",
            &[],
        )?,
        db.sql(
            "DELETE FROM student_verifications WHERE token_hash IN (
                SELECT token_hash FROM student_verifications WHERE expires_at<=unixepoch()
                ORDER BY expires_at LIMIT 500
            )",
            &[],
        )?,
        db.sql(
            "DELETE FROM student_sessions WHERE token_hash IN (
                SELECT token_hash FROM student_sessions WHERE expires_at<=unixepoch()
                ORDER BY expires_at LIMIT 500
            )",
            &[],
        )?,
    ])
    .await
}
