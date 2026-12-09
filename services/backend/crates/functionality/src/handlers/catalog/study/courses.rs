use axum::{
    Json,
    extract::{Path, State},
};

use atlas_infrastructure::queries::Store;
use atlas_interface::models::Failure;

use crate::{
    models::catalog::Curriculum, queries::catalog::study::cards::STRATEGY_COURSE,
    services::catalog::study::courses::detail,
};
use atlas_interface::models::Reply;
use worker::Env;

#[worker::send]
pub async fn read(State(env): State<Env>, Path(slug): Path<String>) -> Reply {
    if slug == STRATEGY_COURSE {
        return Err(Failure::missing());
    }

    let course = detail(&Store::open(&env)?, &slug).await?;

    Ok(Json(Curriculum::compact(course)))
}
