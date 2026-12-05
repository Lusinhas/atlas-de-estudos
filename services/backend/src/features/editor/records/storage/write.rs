use serde_json::{Map, Value};
use uuid::Uuid;
use worker::{Env, Request, Response, Result};

use super::super::{choices, solutions};
use super::query::statement;
use crate::features::editor::{
    auth::Session, catalog, change::audit_id, records::fields::Resource,
};
use crate::platform::{
    http::{not_found, problem},
    input,
};

pub async fn write(
    mut req: Request,
    env: &Env,
    session: &Session,
    name: &str,
    id: Option<&str>,
) -> Result<Response> {
    let Some(resource) = Resource::read(name) else {
        return not_found();
    };
    let body = match input::json::<Map<String, Value>>(&mut req, 96 * 1024).await? {
        Ok(body) => body,
        Err(response) => return Ok(response),
    };
    let creating = id.is_none();
    let Some(edit) = resource.edit(body, creating) else {
        return problem(
            400,
            "INVALID_INPUT",
            "Confira os campos e a revisão do registro.",
        );
    };

    let db = env.d1("DB")?;
    let id = id.map_or_else(|| Uuid::new_v4().to_string(), str::to_owned);
    let now = input::instant(input::epoch());
    let operation = Uuid::new_v4().to_string();
    let choices = edit
        .choices
        .as_ref()
        .map(|body| choices::replace(&db, &id, body, &operation))
        .transpose()?;
    let solution = edit
        .solution
        .as_ref()
        .map(|body| solutions::replace(&db, &id, body, &operation, &now))
        .transpose()?;
    let change = statement(&db, &resource, edit, session, &id, &now)?;
    let receipt = audit_id(
        &db,
        session,
        if creating { "create" } else { "update" },
        resource.name,
        &id,
        &now,
        &operation,
    )?;
    let mut statements = match choices {
        Some((remove, put)) => vec![change, receipt, remove, put],
        None => vec![change, receipt],
    };
    statements.extend(solution);
    let result = db.batch(statements).await?;
    if let Some(change) = result.first()
        && !change.results::<Value>()?.is_empty()
    {
        let details = catalog::detail(env, name, &id).await?;
        return Ok(if creating {
            details.with_status(201)
        } else {
            details
        });
    }

    if !creating && catalog::detail(env, name, &id).await?.status_code() == 404 {
        return not_found();
    }

    problem(
        409,
        "CONFLICT",
        "O registro mudou ou os vínculos conflitam com o acervo.",
    )
}
