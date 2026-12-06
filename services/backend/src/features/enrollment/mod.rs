mod admin;
mod delivery;
mod public;
mod recovery;

use axum::Router;
use worker::Env;

pub(crate) use recovery::available as password_recovery_available;

pub fn routes() -> Router<Env> {
    public::routes()
        .merge(admin::routes())
        .merge(recovery::routes())
}

pub(crate) async fn cleanup(
    db: &crate::platform::store::Db,
) -> crate::transport::response::Result<()> {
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
    ]).await
}
