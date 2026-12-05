use super::database::{member, write};
use super::results::classify;
use crate::features::vault::identity;
use crate::features::vault::records::Record;
use crate::platform::http::problem;
use crate::platform::input;
use serde::Deserialize;
use std::collections::HashSet;
use worker::{D1Database, Request, Response, Result};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub(super) struct Push {
    pub vault_id: String,
    pub device_id: String,
    pub records: Vec<Record>,
}

pub async fn push(mut req: Request, db: &D1Database, id: &str) -> Result<Response> {
    let batch: Push = match input::json(&mut req, 1_500_000).await? {
        Ok(batch) => batch,
        Err(response) => return Ok(response),
    };
    if id != batch.vault_id
        || !identity::device_id(&batch.device_id)
        || batch.records.len() > 500
        || !valid(&batch)
    {
        return invalid();
    }

    if !member(db, id, &batch.device_id).await? {
        return problem(
            403,
            "DEVICE_REVOKED",
            "Este aparelho foi desconectado do cofre.",
        );
    }

    let server_time = input::instant(input::epoch());
    let applied = write(db, &batch, &server_time).await?;
    if !member(db, id, &batch.device_id).await? {
        return problem(
            403,
            "DEVICE_REVOKED",
            "Este aparelho foi desconectado do cofre.",
        );
    }

    classify(db, &batch, &server_time, applied).await
}

fn valid(batch: &Push) -> bool {
    let mut seen = HashSet::new();
    batch.records.iter().all(|record| {
        record.valid(&batch.device_id)
            && seen.insert((record.collection.as_str(), record.record_id.as_str()))
    })
}

fn invalid() -> Result<Response> {
    problem(400, "INVALID_INPUT", "Dados da sincronização inválidos.")
}
