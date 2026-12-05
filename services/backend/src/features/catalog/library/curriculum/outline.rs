use serde_json::{Value, json};
use worker::{D1Database, Result};

use super::{plan::authored, stages};
use crate::features::catalog::{
    library::lessons::projection::{JOINS, summary},
    support::{PUBLISHED, projection::cover},
};
use crate::platform::database::{one, rows, text};

pub(in crate::features::catalog::library) struct Grade {
    pub stages: Vec<Value>,
    pub complements: Vec<Value>,
}

pub async fn outline(db: &D1Database, slug: &str) -> Result<Option<Value>> {
    let sql = format!(
        "SELECT json_object('id',c.id,'slug',c.slug,'title',c.title,'area',c.area,
        'description',c.description,'cover',{}) AS data FROM courses c WHERE c.slug=?",
        cover("c.cover_asset_id")
    );
    let Some(course) = one(db, &sql, &[text(slug)]).await? else {
        return Ok(None);
    };

    let result = grade(db, course["id"].as_str().unwrap_or_default(), slug).await?;

    Ok(Some(json!({
        "course":course,"stages":result.stages,"complements":result.complements
    })))
}

pub(in crate::features::catalog::library) async fn grade(
    db: &D1Database,
    id: &str,
    slug: &str,
) -> Result<Grade> {
    let plan = authored(slug);
    let order = if plan.is_some() {
        "m.position,coalesce(link.position,l.position),l.id"
    } else {
        "coalesce(link.position,l.position),m.position,l.id"
    };
    let lessons = rows(
        db,
        &format!(
            "SELECT {} AS data FROM {JOINS}
        LEFT JOIN course_lessons link ON link.lesson_id=l.id AND link.course_id=?1
        WHERE {PUBLISHED} AND (c.id=?1 OR link.course_id IS NOT NULL)
        ORDER BY {order}",
            summary()
        ),
        &[text(id)],
    )
    .await?;
    let stages = rows(db, stages::QUERY, &[text(slug)]).await?;
    let (stages, complements) = stages::assign(stages, lessons, plan);

    Ok(Grade {
        stages,
        complements,
    })
}
