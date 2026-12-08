use axum::{Router, routing::get};

mod collection;
pub(crate) mod facets;
pub mod works;

pub fn router() -> Router<worker::Env> {
    let mut router = Router::new();

    for path in ["essays", "models", "repertoires"] {
        let base = format!("/api/{path}");
        router = router
            .route(&base, get(works::browse))
            .route(&format!("{base}/{{id}}"), get(works::read));
    }

    router.route("/api/essay-library", get(works::library))
}
