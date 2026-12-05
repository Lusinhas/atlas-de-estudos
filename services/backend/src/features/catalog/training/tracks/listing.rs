use serde_json::Value;
use worker::{D1Database, Result};

use super::{AVAILABLE, ITEMS, summary};
use crate::features::catalog::{
    library::curriculum::EDITORIAL_PLAN, support::PUBLISHED,
};
use crate::platform::database::{rows, text};

pub async fn tracks(db: &D1Database) -> Result<Vec<Value>> {
    let count = "coalesce(authored.total,0)+coalesce(retained.total,0)";
    let sql = format!(
        "WITH authored_stages AS MATERIALIZED (
          SELECT t.id AS track_id,c.id AS course_id,s.id,s.position,plan.value AS member_slugs
          FROM json_each(?1) course_plan
          JOIN training_tracks t ON t.slug=course_plan.key
          JOIN courses c ON c.slug=course_plan.key
          JOIN training_stages s ON s.track_id=t.id
          LEFT JOIN json_each(course_plan.value) plan ON plan.key=s.slug
        ), candidates AS (
          SELECT a.track_id,a.id,a.position,a.course_id,l.id AS lesson_id,l.module_id,1 AS authored
          FROM authored_stages a JOIN json_each(a.member_slugs) member
          JOIN lessons l ON l.slug=member.value AND {PUBLISHED}
          UNION ALL
          SELECT a.track_id,a.id,a.position,a.course_id,l.id AS lesson_id,l.module_id,0 AS authored
          FROM authored_stages a CROSS JOIN training_items x ON x.stage_id=a.id
          JOIN lessons l ON l.id=x.lesson_id AND {PUBLISHED}
          WHERE a.member_slugs IS NULL AND x.kind='lesson' AND coalesce(x.note,'')=''
        ), ranked AS (
          SELECT candidate.track_id,candidate.authored,row_number() OVER (
            PARTITION BY candidate.track_id,candidate.lesson_id
            ORDER BY candidate.position,candidate.id
          ) AS occurrence
          FROM candidates candidate JOIN modules m ON m.id=candidate.module_id JOIN courses c ON c.id=m.course_id
          WHERE c.id=candidate.course_id OR EXISTS (
            SELECT 1 FROM course_lessons link
            WHERE link.lesson_id=candidate.lesson_id AND link.course_id=candidate.course_id
          )
        ), authored AS (
          SELECT track_id,count(*) AS total FROM ranked
          WHERE occurrence=1 AND authored=1 GROUP BY track_id
        ), retained AS (
          SELECT s.track_id,count(*) AS total FROM {ITEMS}
          JOIN training_stages s ON s.id=x.stage_id
          LEFT JOIN authored_stages a ON a.id=s.id AND a.member_slugs IS NOT NULL
          WHERE {AVAILABLE} AND (
            a.id IS NULL OR x.kind<>'lesson' OR coalesce(x.note,'')<>''
          ) GROUP BY s.track_id
        )
        SELECT {} AS data FROM training_tracks t
        LEFT JOIN authored ON authored.track_id=t.id
        LEFT JOIN retained ON retained.track_id=t.id
        ORDER BY t.position,t.slug,t.id",
        summary(count),
    );

    rows(db, &sql, &[text(EDITORIAL_PLAN)]).await
}
