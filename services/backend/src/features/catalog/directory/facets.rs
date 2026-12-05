use serde_json::{Value, json};
use worker::{D1Database, Result};

use crate::features::catalog::{
    lessons::TABLES as JOINS,
    support::{PUBLISHED, STRATEGIES, projection::EXAM_PHASE},
};
use crate::platform::database::rows;

pub async fn question_facets(db: &D1Database) -> Result<Value> {
    let scope = "student_questions q JOIN exams e ON e.id=q.exam_id JOIN institutions i ON i.id=e.institution_id LEFT JOIN subjects s ON s.id=q.subject_id";
    let phase = format!("'value',{EXAM_PHASE}");
    let fields = [
        (
            "institutions",
            "'slug',i.slug,'shortName',i.short_name,'name',i.name",
            "i.slug",
            "i.slug",
        ),
        (
            "years",
            "'year',e.year,'questionCount',count(*)",
            "e.year",
            "e.year DESC",
        ),
        ("phases", phase.as_str(), EXAM_PHASE, EXAM_PHASE),
        (
            "subjects",
            "'id',s.id,'slug',s.slug,'name',s.name,'area',s.area",
            "s.slug",
            "s.slug",
        ),
        ("areas", "'area',s.area,'value',s.area", "s.area", "s.area"),
        (
            "difficulties",
            "'difficulty',q.difficulty,'value',q.difficulty",
            "q.difficulty",
            "q.difficulty",
        ),
        ("kinds", "'kind',q.kind", "q.kind", "q.kind"),
    ];
    let mut result = json!({});
    for (key, selection, group, order) in fields {
        let nonempty = if key == "phases" {
            format!(" AND ({EXAM_PHASE})<>''")
        } else {
            String::new()
        };

        let sql = format!(
            "SELECT json_object({selection},'count',count(*)) AS data FROM {scope}
            WHERE q.kind<>'redacao' AND {group} IS NOT NULL{nonempty} GROUP BY {group} ORDER BY {order}"
        );
        result[key] = json!(rows(db, &sql, &[]).await?);
    }
    Ok(result)
}

pub async fn lesson_facets(db: &D1Database, strategies: bool) -> Result<Value> {
    let section = if strategies {
        STRATEGIES.to_owned()
    } else {
        format!("NOT {STRATEGIES}")
    };
    let scopes = format!("{PUBLISHED} AND {section}");
    let courses = rows(
        db,
        &format!(
            "SELECT json_object('id',c.id,'slug',c.slug,'title',c.title,'area',c.area,
          'description',c.description,'position',c.position,'count',count(*),
          'stageCount',(SELECT count(*) FROM training_stages ts
             JOIN training_tracks tt ON tt.id=ts.track_id WHERE tt.slug=c.slug)) AS data
        FROM {JOINS} WHERE {scopes} GROUP BY c.id ORDER BY c.position,c.slug"
        ),
        &[],
    )
    .await?;
    let kinds = rows(
        db,
        &format!(
            "SELECT json_object('kind',l.kind,'value',l.kind,'count',count(*)) AS data FROM {JOINS}
        WHERE {scopes} GROUP BY l.kind ORDER BY l.kind"
        ),
        &[],
    )
    .await?;
    let areas = rows(
        db,
        &format!(
            "SELECT json_object('area',c.area,'value',c.area,'count',count(*)) AS data FROM {JOINS}
        WHERE {scopes} GROUP BY c.area ORDER BY c.area"
        ),
        &[],
    )
    .await?;
    Ok(json!({"courses":courses,"kinds":kinds,"areas":areas}))
}
