use serde::Deserialize;
use worker::{D1Database, Result};

use super::sections::{Section, camel};

pub async fn projection(db: &D1Database, section: Section) -> Result<String> {
    let mut fields = columns(db, section.table, "e").await?;
    if section.name == "assets" {
        fields.push("'path','media/' || e.key".into());
    }
    if section.name == "questions" {
        let choice = object(columns(db, "question_choices", "c").await?);
        let solution = object(columns(db, "question_solutions", "s").await?);
        fields.push(format!(
            "'choices',json((SELECT json_group_array({choice}) FROM question_choices c
              WHERE c.question_id=e.id))"
        ));
        fields.push(format!(
            "'solution',json((SELECT {solution} FROM question_solutions s WHERE s.question_id=e.id))"
        ));
    }

    Ok(object(fields))
}

async fn columns(db: &D1Database, table: &str, alias: &str) -> Result<Vec<String>> {
    let fields = db
        .prepare(format!("PRAGMA table_info({table})"))
        .all()
        .await?
        .results::<Column>()?;
    Ok(fields
        .into_iter()
        .filter(|column| column.name != "object_key")
        .map(|column| field(&column.name, alias))
        .collect())
}

fn field(column: &str, alias: &str) -> String {
    let name = camel(column);
    let value = format!("{alias}.\"{column}\"");
    if matches!(
        column,
        "metadata"
            | "content"
            | "context"
            | "statement"
            | "document"
            | "lessons"
            | "uses"
            | "comments"
            | "steps"
            | "parts"
    ) {
        format!(
            "'{name}',CASE WHEN json_valid({value}) THEN json({value}) ELSE {value} END"
        )
    } else {
        format!("'{name}',{value}")
    }
}

fn object(fields: Vec<String>) -> String {
    format!("json_object({})", fields.join(","))
}

#[derive(Deserialize)]
struct Column {
    name: String,
}
