use std::collections::{HashMap, HashSet};

use super::projection::{JOINS, summary};
use crate::features::catalog::support::PUBLISHED;
use crate::features::catalog::support::projection::cover;
use crate::platform::database::{one, rows, text};
use serde_json::{Value, json};
use worker::{D1Database, Result};

pub async fn outline(db: &D1Database, slug: &str) -> Result<Option<Value>> {
    let sql = format!(
        "SELECT json_object('id',c.id,'slug',c.slug,'title',c.title,'area',c.area,
        'description',c.description,'cover',{}) AS data FROM courses c WHERE c.slug=?",
        cover("c.cover_asset_id")
    );
    let Some(course) = one(db, &sql, &[text(slug)]).await? else {
        return Ok(None);
    };
    let id = course["id"].as_str().unwrap_or_default();
    let lessons = rows(
        db,
        &format!(
            "SELECT {} AS data FROM {JOINS}
        LEFT JOIN course_lessons link ON link.lesson_id=l.id AND link.course_id=?1
        WHERE {PUBLISHED} AND (c.id=?1 OR link.course_id IS NOT NULL)
        ORDER BY coalesce(link.position,l.position),m.position,l.id",
            summary()
        ),
        &[text(id)],
    )
    .await?;
    let mut stages = rows(db, STAGES, &[text(slug)]).await?;
    let lessons_by_id: HashMap<_, _> = lessons
        .iter()
        .filter_map(|lesson| Some((lesson["id"].as_str()?, lesson)))
        .collect();
    let mut assigned = HashSet::new();

    for stage in &mut stages {
        let members = stage
            .as_object_mut()
            .and_then(|record| record.remove("members"));
        let loaded: Vec<_> = members
            .as_ref()
            .and_then(Value::as_array)
            .into_iter()
            .flatten()
            .filter_map(Value::as_str)
            .filter(|id| assigned.insert((*id).to_owned()))
            .filter_map(|id| lessons_by_id.get(id))
            .collect();

        stage["lessons"] = json!(loaded);
    }

    let complements: Vec<_> = lessons
        .into_iter()
        .filter(|row| row["id"].as_str().is_some_and(|id| !assigned.contains(id)))
        .collect();

    Ok(Some(
        json!({"course":course,"stages":stages,"complements":complements}),
    ))
}

const STAGES: &str = "
    SELECT json_object('id',s.id,'slug',s.slug,'title',s.title,
        'description',s.description,'position',s.position,'trackSlug',t.slug,
        'members',json((SELECT json_group_array(item.lesson_id ORDER BY item.position,item.id)
          FROM training_items item WHERE item.stage_id=s.id AND item.kind='lesson'
          AND item.lesson_id IS NOT NULL AND (item.note IS NULL OR item.note='')))) AS data
    FROM training_stages s JOIN training_tracks t ON t.id=s.track_id
    WHERE t.slug=? ORDER BY s.position,s.id";
