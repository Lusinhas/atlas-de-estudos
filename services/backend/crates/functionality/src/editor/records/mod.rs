mod mutation;
mod query;
mod relations;

use super::{content::fields, media};
use axum::Router;
use axum::routing::{get, patch};
use query::{history, listing, read, review};
use worker::Env;

pub fn routes() -> Router<Env> {
    let mut router = Router::new();

    for name in fields::names() {
        let url = format!("/api/admin/{name}");
        let list = if name == "assets" {
            get(listing::list).post(media::upload)
        } else {
            get(listing::list).post(mutation::create)
        };
        let item = get(read::item).put(mutation::edit).delete(mutation::remove);

        router = router
            .route(&url, list)
            .route(&format!("{url}/{{id}}"), item);
    }

    router
        .route("/api/admin/audit", get(history::list))
        .route("/api/admin/questions/{id}/hints", patch(review::hints))
}
