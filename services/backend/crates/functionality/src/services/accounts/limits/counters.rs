use atlas_infrastructure::{queries::Db, services::crypto::hash};
use atlas_interface::models::{Failure, Result};

pub const CLEANUP_CRON: &str = "*/10 * * * *";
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

pub async fn cleanup(db: &Db) -> Result<()> {
    db.run(PURGE, &[]).await
}

pub(crate) fn blocked(attempts: u64, ceiling: u64) -> bool {
    attempts >= ceiling
}

pub(crate) fn actor_key(window: i64, kind: &str, value: &str) -> String {
    hash(format!("atlas:login:{window}:{kind}:{value}").as_bytes())
}

pub(crate) async fn current_window(db: &Db) -> Result<i64> {
    db.one(WINDOW, &[])
        .await?
        .and_then(|row| row["current_window"].as_i64())
        .ok_or(UNAVAILABLE)
}

pub(crate) fn limited() -> Failure {
    Failure(429, "RATE_LIMIT", "Aguarde antes de tentar novamente.")
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use super::{BUMP, COUNTS, PAIR, PURGE, WINDOW, actor_key, blocked};
    use crate::queries::fixture::database;

    #[test]
    fn login_window_retains_the_active_budget_and_purges_only_expired_counters() {
        let db = database();
        db.execute_batch("CREATE TABLE fixture_note(value TEXT); INSERT INTO fixture_note VALUES ('preserve');
            INSERT INTO admin_users(id,username,created_at) VALUES ('editor','synthetic','2026-01-01');")
            .unwrap();

        let window: i64 = db.query_row(WINDOW, [], |row| row.get(0)).unwrap();
        let key = actor_key(window, "ip", "192.0.2.1");
        assert_ne!(key, actor_key(window + 1, "ip", "192.0.2.1"));
        assert_ne!(key, actor_key(window, "user", "192.0.2.1"));

        db.execute(
            "INSERT INTO admin_login_limits VALUES ('other',?1,10),('expired',?2,7)",
            [window, window - 1],
        )
        .unwrap();

        for count in 1..=PAIR {
            db.execute(BUMP, rusqlite::params![key, window]).unwrap();

            let keys = serde_json::json!([key, "expired"]).to_string();
            let actual: i64 = db
                .query_row(COUNTS, rusqlite::params![keys, window], |row| row.get(1))
                .unwrap();

            assert_eq!(actual as u64, count);
            assert_eq!(blocked(actual as u64, PAIR), count == PAIR);
        }

        assert_eq!(db.execute(PURGE, []).unwrap(), 1);
        let rows: u32 = db
            .query_row(
                "SELECT count(*) FROM admin_login_limits WHERE window_start=?",
                [window],
                |row| row.get(0),
            )
            .unwrap();
        assert_eq!(rows, 2);
        assert_eq!(
            db.query_row("SELECT value FROM fixture_note", [], |row| row
                .get::<_, String>(0))
                .unwrap(),
            "preserve"
        );
        assert_eq!(
            db.query_row("SELECT username FROM admin_users", [], |row| row
                .get::<_, String>(0))
                .unwrap(),
            "synthetic",
        );
    }
}
