use serde_json::json;

use crate::platform::{crypto::hash, store::Db};
use crate::transport::response::{Failure, Result};

pub(crate) const CLEANUP_CRON: &str = "*/10 * * * *";
pub(crate) const WINDOW: &str = "SELECT unixepoch()/600 AS current_window";
pub(crate) const PURGE: &str = "DELETE FROM admin_login_limits WHERE actor IN (
    SELECT actor FROM admin_login_limits WHERE window_start<unixepoch()/600
    ORDER BY window_start LIMIT 1024
)";
pub(crate) const BUMP: &str =
    "INSERT INTO admin_login_limits (actor,window_start,attempts)
    VALUES (?1,?2,1+coalesce((
        SELECT attempts FROM admin_login_limits WHERE actor=?3 AND window_start=?2
    ),0))
    ON CONFLICT(actor) DO UPDATE SET
        attempts=max(admin_login_limits.attempts+1,excluded.attempts)
    RETURNING attempts";

const UNAVAILABLE: Failure = Failure(
    500,
    "INTERNAL_ERROR",
    "Não foi possível concluir a operação.",
);

pub(crate) async fn check(db: &Db, ip: &str, username: &str) -> Result<()> {
    let window = current_window(db).await?;
    let user = username.to_lowercase();
    bump(db, window, "ip", ip, &hash(ip.as_bytes())).await?;
    bump(
        db,
        window,
        "user",
        &user,
        &format!("user:{}", hash(user.as_bytes())),
    )
    .await
}

pub(crate) async fn network(db: &Db, ip: &str) -> Result<()> {
    let window = current_window(db).await?;
    bump(db, window, "ip", ip, &hash(ip.as_bytes())).await
}

async fn current_window(db: &Db) -> Result<i64> {
    db.one(WINDOW, &[])
        .await?
        .and_then(|row| row["current_window"].as_i64())
        .ok_or(UNAVAILABLE)
}

pub(crate) async fn cleanup(db: &Db) -> Result<()> {
    db.run(PURGE, &[]).await
}

pub(crate) fn over_limit(attempts: u64) -> bool {
    attempts > 12
}

pub(crate) fn actor_key(window: i64, kind: &str, value: &str) -> String {
    hash(format!("atlas:login:{window}:{kind}:{value}").as_bytes())
}

async fn bump(
    db: &Db,
    window: i64,
    kind: &str,
    value: &str,
    legacy: &str,
) -> Result<()> {
    let args = [
        json!(actor_key(window, kind, value)),
        json!(window),
        json!(legacy),
    ];

    let attempts = db
        .one(BUMP, &args)
        .await?
        .and_then(|row| row["attempts"].as_u64())
        .ok_or(UNAVAILABLE)?;

    if over_limit(attempts) {
        return Err(Failure(
            429,
            "RATE_LIMIT",
            "Aguarde antes de tentar novamente.",
        ));
    }

    Ok(())
}
