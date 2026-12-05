use serde::Deserialize;
use serde_json::json;
use worker::{D1Database, Method, Request, Response, Result};

use super::instrument::load;
use super::result::{grade, version};
use crate::platform::{http, input};

const MAX_BODY: usize = 4096;

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Submission {
    version: String,
    answers: Vec<Answer>,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct Answer {
    pub(super) id: String,
    pub(super) choice: String,
}

pub async fn route(
    mut request: Request,
    db: &D1Database,
    id: &str,
) -> Result<Response> {
    let submitted = request.method() == Method::Post;
    let Some(items) = load(db, id).await? else {
        return if submitted {
            changed()
        } else {
            http::problem(
                404,
                "NO_ASSESSMENT",
                "Verificação indisponível para esta aula.",
            )
        };
    };
    let version = version(id, &items);
    if !submitted {
        let public: Vec<_> = items.iter().map(|item| &item.public).collect();
        return Response::from_json(
            &json!({"lessonId":id,"version":version,"items":public}),
        );
    }
    let submission = match input::json::<Submission>(&mut request, MAX_BODY).await? {
        Ok(value) => value,
        Err(response) => return Ok(response),
    };
    if submission.version != version {
        return changed();
    }

    grade(id, &version, &items, &submission.answers)
}

fn changed() -> Result<Response> {
    http::problem(409, "ASSESSMENT_CHANGED", "Reabra a aferição atualizada.")
}
