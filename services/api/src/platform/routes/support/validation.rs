use std::result::Result as StdResult;

use worker::{D1Database, Env, Response, Result};

use crate::features::catalog::support::Query;
use crate::platform::http;

pub(super) type Context = (D1Database, Query, u32, u32);

pub(crate) fn context(
    env: &Env,
    raw: Option<String>,
) -> Result<StdResult<Context, Response>> {
    let query = Query::new(raw.as_deref().unwrap_or_default());

    if query.invalid() {
        return http::problem(400, "INVALID_INPUT", "Informe filtros válidos.")
            .map(Err);
    }

    let Some((page, size)) = query.pagination() else {
        return http::problem(400, "INVALID_INPUT", "Informe uma página válida.")
            .map(Err);
    };

    Ok(Ok((env.d1("DB")?, query, page, size)))
}
