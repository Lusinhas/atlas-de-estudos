use worker::Env;

use crate::services::accounts::delivery;
use atlas_interface::models::{Failure, Result};

pub(crate) fn available(env: &Env) -> bool {
    delivery::configured(env).is_ok()
}

pub(crate) fn require_delivery(env: &Env) -> Result<()> {
    if !available(env) {
        return Err(Failure(
            503,
            "RECOVERY_UNAVAILABLE",
            "A recuperação por e-mail não está disponível.",
        ));
    }

    Ok(())
}
