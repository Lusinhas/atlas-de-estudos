use axum::Router;
use worker::Env;

mod assessments;
mod tracks;

pub(super) fn router() -> Router<Env> {
    tracks::router().merge(assessments::router())
}
