use serde_json::{Value, json};

use crate::services::accounts::limits::counters::{
    ACCOUNT, BUMP, COUNTS, NETWORK, PAIR, actor_key, blocked, current_window, limited,
};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

struct Actor {
    key: String,
    ceiling: u64,
}

pub(crate) struct Limiter<'a> {
    db: &'a Db,
    window: i64,
    actors: Vec<Actor>,
}

impl<'a> Limiter<'a> {
    pub(crate) async fn credentials(db: &'a Db, ip: &str, user: &str) -> Result<Self> {
        let user = user.to_lowercase();
        let pair = format!("{user}\n{ip}");

        Self::open(
            db,
            &[
                ("ip", ip, NETWORK),
                ("pair", &pair, PAIR),
                ("user", &user, ACCOUNT),
            ],
        )
        .await
    }

    pub(crate) async fn network(db: &'a Db, ip: &str) -> Result<Self> {
        Self::open(db, &[("ip", ip, NETWORK)]).await
    }

    pub(crate) async fn record(&self) -> Result<()> {
        let statements = self
            .actors
            .iter()
            .map(|actor| self.db.sql(BUMP, &[json!(actor.key), json!(self.window)]))
            .collect::<Result<Vec<_>>>()?;

        self.db.commit(statements).await
    }

    pub(crate) async fn settle<T>(&self, outcome: Result<T>) -> Result<T> {
        if let Err(Failure(400 | 401, ..)) = &outcome {
            self.record().await?;
        }

        outcome
    }

    async fn open(db: &'a Db, actors: &[(&str, &str, u64)]) -> Result<Self> {
        let window = current_window(db).await?;
        let actors: Vec<_> = actors
            .iter()
            .map(|(kind, value, ceiling)| Actor {
                key: actor_key(window, kind, value),
                ceiling: *ceiling,
            })
            .collect();
        let limiter = Self { db, window, actors };

        limiter.admit().await?;

        Ok(limiter)
    }

    async fn admit(&self) -> Result<()> {
        let keys: Vec<_> = self.actors.iter().map(|actor| actor.key.clone()).collect();
        let args = [json!(Value::from(keys).to_string()), json!(self.window)];
        let rows = self.db.rows(COUNTS, &args).await?;

        for row in rows {
            let attempts = row["attempts"].as_u64().unwrap_or_default();
            let actor = self.actors.iter().find(|actor| row["actor"] == actor.key);

            if actor.is_some_and(|actor| blocked(attempts, actor.ceiling)) {
                return Err(limited());
            }
        }

        Ok(())
    }
}
