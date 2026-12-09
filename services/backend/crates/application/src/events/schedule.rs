use atlas_functionality::services::accounts::limits::CLEANUP_CRON;
use atlas_infrastructure::monitoring::Incident;
use worker::{Env, event};

use crate::maintenance::{expire, sweep};

#[event(scheduled)]
async fn scheduled(
    event: worker::ScheduledEvent,
    env: Env,
    _: worker::ScheduleContext,
) {
    let failed = if event.cron() == CLEANUP_CRON {
        expire(&env).await.is_err()
    } else {
        !sweep(&env).await
    };

    if failed {
        Incident::maintenance().emit(&env);
    }
}
