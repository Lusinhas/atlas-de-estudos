use std::collections::BTreeMap;

use serde_json::{Value, json};
use worker::D1Database;

use super::super::package::SectionRows;
use super::normalize::{columns, normalize};
use super::questions::attach;
use super::statements::statement;
use crate::features::editor::audit;
use crate::features::editor::auth::Session;
use crate::platform::input;

#[derive(Debug)]
pub enum Rejected {
    Invalid,
    Conflict,
    Large,
}

pub async fn apply(
    db: &D1Database,
    session: &Session,
    sections: SectionRows,
) -> Result<Value, Rejected> {
    let mut statements = Vec::new();
    let mut labels = Vec::new();
    let mut locations = Vec::<String>::new();
    let now = input::instant(input::epoch());

    for (section, rows) in sections {
        if rows.is_empty() {
            continue;
        }

        if section.name == "assets" {
            locations.extend(rows.iter().filter_map(|row| {
                row.get("object_key")
                    .and_then(Value::as_str)
                    .map(str::to_owned)
            }));
        }
        for (section, rows) in attach(section, rows)? {
            let fields = columns(db, section).await?;
            let groups = normalize(section, rows, &fields, &now)?;
            for (columns, rows) in groups {
                for part in rows.chunks(24) {
                    statements
                        .push(statement(db, session, section, &columns, part, &now)?);
                    labels.push(
                        (!matches!(
                            section.table,
                            "question_choices" | "question_solutions"
                        ))
                        .then_some(section.name),
                    );
                }
            }
        }
    }

    if statements.len() > 78 {
        return Err(Rejected::Large);
    }
    if statements.is_empty() {
        return Ok(
            json!({"source":"atlas-package","files":0,"created":{},"updated":{},"warnings":[]}),
        );
    }
    statements.push(
        audit(db, session, "import", "archive", "atlas-package", &now)
            .map_err(|_| Rejected::Conflict)?,
    );
    if !locations.is_empty() {
        statements.push(db.prepare(
            "DELETE FROM asset_uploads WHERE location IN (SELECT value FROM json_each(?))
             AND EXISTS(SELECT 1 FROM assets WHERE object_key=asset_uploads.location)",
        ).bind(&[json!(locations).to_string().into()]).map_err(|_| Rejected::Conflict)?);
    }
    let changes = db.batch(statements).await.map_err(|_| Rejected::Conflict)?;
    let mut counts = BTreeMap::new();
    for (label, result) in labels.into_iter().zip(changes) {
        if let Some(label) = label {
            *counts.entry(label).or_insert(0) += result
                .results::<Value>()
                .map_err(|_| Rejected::Conflict)?
                .len();
        }
    }

    Ok(
        json!({"source":"atlas-package","files":counts.len(),"created":{},"updated":counts,
        "warnings":["O relatório agrupa os registros gravados na coluna de atualizados."]}),
    )
}
