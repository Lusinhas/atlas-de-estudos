mod children;
mod read;
mod review;
mod write;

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
        let mut list = get(read::list);

        if !matches!(name, "modules" | "assets") {
            list = list.post(write::create);
        }

        if name == "assets" {
            list = list.post(super::media::upload);
        }

        router = router.route(&url, list);

        let mut item = get(read::item);

        if name != "modules" {
            item = item.put(write::edit).delete(write::remove);
        }

        router = router.route(&format!("{url}/{{id}}"), item);
    }

    router.route("/api/admin/questions/{id}/hints", patch(review::hints))
}
