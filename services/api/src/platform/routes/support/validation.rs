use std::result::Result as StdResult;

use worker::{D1Database, Env, Response, Result};

use crate::features::catalog::support::Query;
use crate::platform::http;

pub(in crate::platform::routes) struct Context {
    pub db: D1Database,
    pub query: Query,
    pub page: u32,
    pub page_size: u32,
}

pub(crate) fn context(
    env: &Env,
    raw: Option<String>,
) -> Result<StdResult<Context, Response>> {
    let query = Query::new(raw.as_deref().unwrap_or_default());

    if query.invalid() {
        return http::problem(400, "INVALID_INPUT", "Informe filtros válidos.")
            .map(Err);
    }

    let Some((page, page_size)) = query.pagination() else {
        return http::problem(400, "INVALID_INPUT", "Informe uma página válida.")
            .map(Err);
    };

    Ok(Ok(Context {
        db: env.d1("DB")?,
        query,
        page,
        page_size,
    }))
}
