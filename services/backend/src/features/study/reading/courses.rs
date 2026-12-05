use axum::extract::{Path, State};
use serde_json::{Value, json};

use crate::platform::store::{Store, text};

#[worker::send]
pub async fn read(
    State(env): State<worker::Env>,
    Path(slug): Path<String>,
) -> crate::platform::http::Reply {
    Ok(axum::Json(detail(&Store::open(&env)?, &slug).await?))
}

pub async fn detail(
    db: &Store,
    slug: &str,
) -> Result<Value, crate::platform::http::Error> {
    let course = db
        .one(
            "SELECT id,slug,title,area,description,
        (SELECT json_object('id',id,'key',key,'url',url,'alt',alt) FROM atlas_asset
        WHERE id=c.cover_asset_id) AS \"@cover\" FROM courses c WHERE slug=?",
            &[slug],
        )
        .await?;
    let mut stages = db
        .rows(
            "SELECT s.id,t.slug trackSlug,s.slug,s.title,s.description,
        row_number() OVER (ORDER BY s.position,s.id)-1 position
        FROM training_stages s JOIN training_tracks t ON t.id=s.track_id
        WHERE t.slug=? ORDER BY s.position,s.id",
            &[slug],
        )
        .await?;
    let query = "SELECT l.*,coalesce(o.key,cl.position) sequence
        FROM atlas_lesson l LEFT JOIN course_lessons cl ON cl.lesson_id=l.id
            AND cl.course_id=?
        LEFT JOIN course_study_orders seq ON seq.course_slug=?
        LEFT JOIN json_each(seq.lessons) o ON o.value=l.slug
        WHERE l.courseSlug=? OR cl.course_id IS NOT NULL OR o.key IS NOT NULL
        ORDER BY sequence IS NULL,sequence,l._modulePosition,l.position,l.id";
    let rows = db.rows(query, &[text(&course, "id"), slug, slug]).await?;
    let complements = arrange(&mut stages, rows);
    Ok(json!({"course":course,"stages":stages,"complements":complements}))
}

fn arrange(stages: &mut [Value], rows: Vec<Value>) -> Vec<Value> {
    let endings: Value =
        serde_json::from_str(include_str!("../../../../data/curriculum.json")).unwrap();
    let mut stage_index = 0;
    let mut complements = Vec::new();
    for stage in stages.iter_mut() {
        stage["lessons"] = json!([]);
    }
    for mut row in rows {
        let selected = !crate::platform::store::field(&mut row, "sequence").is_null();
        let Some(stage) = stages.get_mut(stage_index).filter(|_| selected) else {
            complements.push(row);
            continue;
        };
        let end = &endings[text(stage, "slug")];
        let last = if end.is_string() {
            row["slug"] == *end
        } else {
            text(stage, "description")
                .trim_end_matches('.')
                .ends_with(text(&row, "title"))
        };
        stage["lessons"].as_array_mut().unwrap().push(row);
        if last {
            stage_index += 1;
        }
    }
    complements
}

pub fn sequence(course: &Value) -> Vec<(&Value, Option<&Value>)> {
    let mut entries = Vec::new();
    for stage in course["stages"].as_array().into_iter().flatten() {
        for lesson in stage["lessons"].as_array().into_iter().flatten() {
            entries.push((lesson, Some(stage)));
        }
    }
    entries.extend(
        course["complements"]
            .as_array()
            .into_iter()
            .flatten()
            .map(|v| (v, None)),
    );
    entries
}
