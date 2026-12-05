use worker::{Response, Result};

use super::super::support::Context;
use crate::features::catalog::directory;
use crate::platform::http;

pub(super) async fn institutions(context: Context) -> Result<Response> {
    Response::from_json(&directory::institutions(&context.db).await?)
}

pub(super) async fn catalog(context: Context) -> Result<Response> {
    Response::from_json(&directory::catalog(&context.db).await?)
}

pub(super) async fn dashboard(context: Context) -> Result<Response> {
    Response::from_json(&directory::dashboard(&context.db, &context.query).await?)
}

pub(super) async fn search(context: Context) -> Result<Response> {
    if context.query.search().chars().count() < 2 {
        return http::problem(
            400,
            "INVALID_INPUT",
            "Informe ao menos dois caracteres para pesquisar.",
        );
    }

    Response::from_json(&directory::search(&context.db, &context.query).await?)
}
