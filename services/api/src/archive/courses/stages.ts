import { rows } from "../../runtime";
import { stagePosition } from "../curriculum";

export function stagesForCourse(db: D1Database, slug: string) {
  return rows<{ id: string }>(
    db,
    `SELECT s.id,s.slug,s.title,s.description,
        ${stagePosition} AS position,t.slug AS trackSlug
      FROM training_tracks t JOIN training_stages s ON s.track_id=t.id
      WHERE t.slug=? ORDER BY s.position,s.id`,
    slug,
  );
}
