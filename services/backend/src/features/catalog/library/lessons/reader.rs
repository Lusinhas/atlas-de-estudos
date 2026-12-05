use serde_json::{Value, json};
use worker::{D1Database, Result};

use super::super::curriculum::{authored, grade, neighbors};
use super::projection::{JOINS, ORDER, STAGE, summary};
use crate::features::catalog::support::{
    LESSON_URL_SLUG, PUBLISHED, STRATEGIES, projection::attachments,
};
use crate::platform::database::{one, rows, text};

pub async fn detail(
    db: &D1Database,
    course: Option<&str>,
    id: &str,
    strategies: bool,
) -> Result<Option<Value>> {
    let mut args = vec![text(id), text(id), text(id)];
    let mut scope =
        format!("{PUBLISHED} AND (l.id=? OR l.slug=? OR ({LESSON_URL_SLUG})=?)");
    if let Some(course) = course {
        scope.push_str(" AND c.slug=?");
        args.push(text(course));
    }
    if strategies {
        scope.push_str(&format!(" AND {STRATEGIES}"));
    }
    let projection = format!("json_set({},'$.content',json(l.content))", summary());
    let sql = format!("SELECT json_object('lesson',{projection},'study',json((
        SELECT json_remove(s.document,'$.assessment','$.assessmentRevised','$.bankExamplesRevised','$.layout')
        FROM lesson_studies s WHERE s.source_key=l.source_key)),
        'stage',json(({STAGE}))) AS data
        FROM {JOINS} WHERE {scope} ORDER BY {ORDER} LIMIT 1");
    let Some(mut result) = one(db, &sql, &args).await? else {
        return Ok(None);
    };
    navigation(db, &mut result).await?;
    result["assets"] = json!(attachments(db, &result).await?);
    crate::features::media::rewrite_urls(&mut result);

    Ok(Some(result))
}

async fn navigation(db: &D1Database, result: &mut Value) -> Result<()> {
    let course = &result["lesson"]["course"];
    let course_id = course["id"].as_str().unwrap_or_default();
    let slug = course["slug"].as_str().unwrap_or_default();
    let id = result["lesson"]["id"].as_str().unwrap_or_default();

    if authored(slug).is_some() {
        let curriculum = grade(db, course_id, slug).await?;
        if let Some(reading) = neighbors(db, slug, id, &curriculum).await? {
            result["stage"] = reading.stage;
            result["previous"] = reading.previous;
            result["next"] = reading.next;
            if let Some(study) = result["study"].as_object_mut() {
                study.insert("coursePosition".into(), json!(reading.position));
                study.insert("courseTotal".into(), json!(reading.total));
            }

            return Ok(());
        }
    }

    siblings(db, result, course_id.to_owned()).await
}

async fn siblings(
    db: &D1Database,
    result: &mut Value,
    course_id: String,
) -> Result<()> {
    let siblings = rows(
        db,
        &format!(
            "SELECT {} AS data FROM {JOINS} WHERE {PUBLISHED} AND c.id=? ORDER BY {ORDER}",
            summary()
        ),
        &[text(&course_id)],
    )
    .await?;
    let current = siblings
        .iter()
        .position(|row| row["id"] == result["lesson"]["id"]);
    let previous = current
        .and_then(|position| position.checked_sub(1))
        .and_then(|position| siblings.get(position));
    let next = current.and_then(|position| siblings.get(position + 1));

    result["previous"] = previous.cloned().unwrap_or(Value::Null);
    result["next"] = next.cloned().unwrap_or(Value::Null);

    Ok(())
}
