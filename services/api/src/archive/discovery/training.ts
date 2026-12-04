import { covers } from "../../media";
import { first, missing, rows } from "../../runtime";
import {
  coursePlan,
  readingAdjustments,
  restoreActivities,
  stageAssignments,
} from "../curriculum";
import { publishedActivity } from "../publication";
import { stageItems } from "./stages";

const tracksQuery = `
  SELECT t.id,t.slug,t.title,t.description,t.area,t.position,
    t.cover_asset_id AS coverAssetId,
    (SELECT count(*) FROM training_stages WHERE track_id=t.id) AS stageCount,
    (SELECT count(*) FROM training_items x JOIN training_stages s ON s.id=x.stage_id
      WHERE s.track_id=t.id AND ${publishedActivity}) AS itemCount
  FROM training_tracks t
`;

export async function trainings(db: D1Database) {
  const [tracks, adjustments] = await Promise.all([
    rows<{ id: string; itemCount: number }>(
      db,
      `${tracksQuery} ORDER BY position,slug`,
    ),
    readingAdjustments(db),
  ]);
  const items = tracks.map((track) => ({
    ...track,
    itemCount: track.itemCount + (adjustments.get(track.id) ?? 0),
  }));

  return {
    items: await covers(db, items),
  };
}

export async function training(db: D1Database, slug: string) {
  const track = await first<{ id: string }>(db, `${tracksQuery} WHERE t.slug=?`, slug);

  if (!track) {
    missing();
  }

  const [stages, original, decorated, sequence] = await Promise.all([
    rows<{ id: string }>(
      db,
      `
        SELECT id, slug, title, description, position
        FROM training_stages
        WHERE track_id=?
        ORDER BY position, id
      `,
      track.id,
    ),
    stageItems(db, track.id),
    covers(db, [track]),
    coursePlan(slug) ? stageAssignments(db, slug) : [],
  ]);

  const items = restoreActivities(original, sequence);
  const entries = stages.map((stage) => ({
    ...stage,
    items: items.get(stage.id) ?? [],
  }));
  const itemCount = entries.reduce((total, stage) => total + stage.items.length, 0);

  return {
    track: { ...decorated[0], itemCount },
    stages: entries,
  };
}
