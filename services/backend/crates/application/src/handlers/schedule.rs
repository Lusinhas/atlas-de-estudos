use atlas_functionality::services::accounts::limits::CLEANUP_CRON;
use atlas_infrastructure::services::monitoring::Incident;
use worker::{Env, ScheduleContext, ScheduledEvent, event};

use crate::services::{expire, sweep};

#[event(scheduled)]
async fn scheduled(event: ScheduledEvent, env: Env, _: ScheduleContext) {
    let failed = if event.cron() == CLEANUP_CRON {
        expire(&env).await.is_err()
    } else {
        !sweep(&env).await
    };

    if failed {
        Incident::maintenance().emit(&env);
    }
}
