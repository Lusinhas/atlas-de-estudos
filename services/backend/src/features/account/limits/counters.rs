use crate::platform::{crypto::hash, store::Db};
use crate::transport::response::{Failure, Result};

pub(crate) const CLEANUP_CRON: &str = "*/10 * * * *";
pub(crate) const NETWORK: u64 = 200;
pub(crate) const PAIR: u64 = 12;
pub(crate) const ACCOUNT: u64 = 100;
pub(crate) const WINDOW: &str = "SELECT unixepoch()/600 AS current_window";
pub(crate) const PURGE: &str = "DELETE FROM admin_login_limits WHERE actor IN (
    SELECT actor FROM admin_login_limits WHERE window_start<unixepoch()/600
    ORDER BY window_start LIMIT 1024
)";
pub(crate) const COUNTS: &str = "SELECT actor,attempts FROM admin_login_limits
    WHERE actor IN (SELECT value FROM json_each(?1)) AND window_start=?2";
pub(crate) const BUMP: &str =
    "INSERT INTO admin_login_limits (actor,window_start,attempts)
    VALUES (?1,?2,1)
    ON CONFLICT(actor) DO UPDATE SET attempts=admin_login_limits.attempts+1";

const UNAVAILABLE: Failure = Failure(
    500,
    "INTERNAL_ERROR",
    "Não foi possível concluir a operação.",
);

pub(crate) async fn cleanup(db: &Db) -> Result<()> {
    db.run(PURGE, &[]).await
}

pub(crate) fn blocked(attempts: u64, ceiling: u64) -> bool {
    attempts >= ceiling
}

pub(crate) fn actor_key(window: i64, kind: &str, value: &str) -> String {
    hash(format!("atlas:login:{window}:{kind}:{value}").as_bytes())
}

pub(super) async fn current_window(db: &Db) -> Result<i64> {
    db.one(WINDOW, &[])
        .await?
        .and_then(|row| row["current_window"].as_i64())
        .ok_or(UNAVAILABLE)
}

pub(super) fn limited() -> Failure {
    Failure(429, "RATE_LIMIT", "Aguarde antes de tentar novamente.")
}
