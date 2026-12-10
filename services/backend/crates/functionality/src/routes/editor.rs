use axum::Router;
use axum::routing::{get, patch, post};
use worker::Env;

use crate::handlers::editor::archive::{download, import, plan};
use crate::handlers::editor::mutation::{purge, remove, save, upload};
use crate::handlers::editor::records::{history, listing, read, review};
use crate::models::editor::records::names;

pub fn router() -> Router<Env> {
    records().merge(archive())
}

fn records() -> Router<Env> {
    let mut router = Router::new();

    for name in names() {
        let url = format!("/api/admin/{name}");
        let list = if name == "assets" {
            get(listing::list).post(upload::upload)
        } else {
            get(listing::list).post(save::create)
        }
        .delete(purge::purge);
        let item = get(read::item).put(save::edit).delete(remove::remove);

        router = router
            .route(&url, list)
            .route(&format!("{url}/{{id}}"), item);
    }

    router
        .route("/api/admin/audit", get(history::list))
        .route("/api/admin/questions/{id}/hints", patch(review::hints))
}

fn archive() -> Router<Env> {
    Router::new()
        .route("/api/admin/export/plan", get(plan::plan))
        .route("/api/admin/export/{name}", get(download::download))
        .route("/api/admin/import", post(import::import))
}
