import { rows } from "../../runtime";
import { inCollection } from "../collections/scope";
import { published } from "../lessons/projection";
import { printedCourses } from "./catalog";

export const membership = `
  WITH selected AS MATERIALIZED (
    SELECT t.id,t.slug,p.value AS plan FROM json_each(?) p
    JOIN training_tracks t ON t.slug=p.key
  ), printed AS MATERIALIZED (
    SELECT t.id AS trackId,s.id AS stageId,l.id AS lessonId,n.key AS position
    FROM selected t CROSS JOIN json_each(t.plan) stage
    JOIN training_stages s ON s.track_id=t.id AND s.slug=stage.key
    CROSS JOIN json_each(stage.value) n JOIN lessons l ON l.source_key=n.value
  ), members AS (
    SELECT trackId,stageId,lessonId,0 AS extra,position FROM printed
    UNION ALL
    SELECT t.id,i.stage_id,i.lesson_id,1,i.position FROM selected t
    JOIN training_stages s ON s.track_id=t.id
    JOIN training_items i ON i.stage_id=s.id AND i.kind='lesson' AND i.note IS NULL
    WHERE NOT EXISTS(SELECT 1 FROM printed p
      WHERE p.trackId=t.id AND p.lessonId=i.lesson_id)
  ), eligible AS (
    SELECT i.*,l.slug,l.title,l.reading_minutes AS readingMinutes,c.slug AS courseSlug
    FROM members i JOIN selected t ON t.id=i.trackId JOIN lessons l ON l.id=i.lessonId
    JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id
    WHERE ${published} AND ${inCollection(false)} AND (c.slug=t.slug OR EXISTS (
      SELECT 1 FROM course_lessons cl JOIN courses cc ON cc.id=cl.course_id
      WHERE cc.slug=t.slug AND cl.lesson_id=l.id))
  )
`;

export async function readingAdjustments(db: D1Database) {
  const adjustments = await rows<{ id: string; delta: number }>(
    db,
    `${membership}
      SELECT e.trackId AS id,count(DISTINCT e.lessonId) - (
        SELECT count(*) FROM training_stages s JOIN training_items x ON x.stage_id=s.id
        WHERE s.track_id=e.trackId AND x.kind='lesson' AND x.note IS NULL
      ) AS delta FROM eligible e GROUP BY e.trackId HAVING min(e.extra)=0`,
    printedCourses,
  );

  return new Map(adjustments.map(({ id, delta }) => [id, delta]));
}
