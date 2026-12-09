use worker::Env;

use atlas_interface::response::{Failure, Result};

pub(crate) fn available(env: &Env) -> bool {
    crate::services::accounts::delivery::configured(env).is_ok()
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
