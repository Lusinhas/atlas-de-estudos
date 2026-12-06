mod history;
mod listing;
pub(super) mod read;
pub(super) mod review;

use super::mutation;
use axum::Router;
use axum::routing::{get, patch};
use worker::Env;

pub fn routes() -> Router<Env> {
    let mut router = Router::new();

    for name in [
        "questions",
        "exams",
        "essays",
        "lessons",
        "assets",
        "institutions",
        "modules",
    ] {
        let url = format!("/api/admin/{name}");
        let mut list = get(listing::list);

        if !matches!(name, "modules" | "assets") {
            list = list.post(mutation::create);
        }

        if name == "assets" {
            list = list.post(super::media::upload);
        }

        router = router.route(&url, list);

        let mut item = get(read::item);

        if name != "modules" {
            item = item.put(mutation::edit).delete(mutation::remove);
        }

        router = router.route(&format!("{url}/{{id}}"), item);
    }

    router
        .route("/api/admin/audit", get(history::list))
        .route("/api/admin/questions/{id}/hints", patch(review::hints))
}
