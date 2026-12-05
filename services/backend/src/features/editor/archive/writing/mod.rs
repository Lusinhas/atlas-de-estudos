use std::io::ErrorKind;

use serde_json::json;
use worker::{Env, FormEntry, Request, Response, Result};

use self::database::Rejected;
use super::format::decode;
use crate::features::editor::auth::Session;
use crate::platform::{http::problem, input};

mod database;
mod media;
mod package;

pub async fn import(
    mut req: Request,
    env: &Env,
    session: &Session,
) -> Result<Response> {
    let form = match input::form(&mut req, 24 * 1024 * 1024).await? {
        Ok(form) => form,
        Err(error) => return Ok(error),
    };
    let Some(FormEntry::File(file)) = form.get("file") else {
        return problem(400, "INVALID_INPUT", "Selecione um volume para importar.");
    };
    let bytes = file.bytes().await?;
    let entries = match decode(&bytes) {
        Ok(entries) => entries,
        Err(error) if error.kind() == ErrorKind::FileTooLarge => {
            return problem(
                413,
                "PAYLOAD_TOO_LARGE",
                "O volume excede 32 MiB descomprimidos.",
            );
        }
        Err(_) => return problem(400, "INVALID_INPUT", "O volume TAR.GZ é inválido."),
    };
    let mut sections = match package::sections(&entries) {
        Ok(sections) => sections,
        Err(package::ManifestError::Invalid) => {
            return problem(400, "INVALID_INPUT", "O manifesto do volume é inválido.");
        }
        Err(package::ManifestError::LegacyLessonEdits) => {
            return problem(
                400,
                "LEGACY_LESSON_EDITS",
                "Este volume contém revisões de aulas de um formato anterior.",
            );
        }
    };

    if let Err(error) = media::stage(env, &mut sections, &entries).await {
        return rejection(error);
    }

    match database::apply(&env.d1("DB")?, session, sections).await {
        Ok(report) => Response::from_json(&json!({"report":report})),
        Err(error) => rejection(error),
    }
}

fn rejection(error: Rejected) -> Result<Response> {
    match error {
        Rejected::Invalid => {
            problem(400, "INVALID_INPUT", "O volume contém registros inválidos.")
        }
        Rejected::Conflict => problem(
            409,
            "CONFLICT",
            "O volume conflita com o acervo ou seus vínculos.",
        ),
        Rejected::Large => problem(
            413,
            "PAYLOAD_TOO_LARGE",
            "Limite os registros de cada volume.",
        ),
    }
}
