use axum::extract::{Path, State};

use atlas_infrastructure::data::store::Store;
use atlas_interface::response::Failure;

use crate::{
    queries::catalog::study::cards::STRATEGY_COURSE,
    services::catalog::study::courses::detail,
};

#[worker::send]
pub async fn read(
    State(env): State<worker::Env>,
    Path(slug): Path<String>,
) -> atlas_interface::Reply {
    if slug == STRATEGY_COURSE {
        return Err(Failure::missing());
    }

    Ok(axum::Json(detail(&Store::open(&env)?, &slug).await?))
}
