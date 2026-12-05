mod assessments;
mod tracks;

use axum::Router;
use worker::Env;

pub(super) fn router() -> Router<Env> {
    tracks::router().merge(assessments::router())
}
