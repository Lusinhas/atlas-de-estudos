import { lessonPublicSlug } from "@atlas/core";
import { rows } from "../../runtime";
import { coursePlan } from "./catalog";
import { membership } from "./membership";

interface Reading {
  id: string;
  slug: string;
  title: string;
  readingMinutes: number;
  courseSlug: string;
  extra: number;
  stageId: string;
  stageSlug: string;
  stageTitle: string;
  stagePosition: number;
}

export const stagePosition = `(SELECT count(*) FROM training_stages prior
  WHERE prior.track_id=s.track_id AND (prior.position,prior.id)<(s.position,s.id))`;

export async function stageAssignments(db: D1Database, slug: string) {
  const result = await rows<Reading>(
    db,
    `${membership}
      SELECT i.lessonId AS id,i.slug,i.title,i.readingMinutes,i.courseSlug,i.extra,
        s.id AS stageId,s.slug AS stageSlug,s.title AS stageTitle,
        ${stagePosition} AS stagePosition
      FROM eligible i JOIN training_stages s ON s.id=i.stageId
      ORDER BY s.position,s.id,i.extra,i.position,i.lessonId`,
    JSON.stringify({ [slug]: coursePlan(slug) ?? {} }),
  );
  const found = new Set<string>();

  return result.flatMap(
    ({ stageId, stageSlug, stageTitle, stagePosition, extra, ...lesson }) => {
      if (found.has(lesson.id)) {
        return [];
      }

      found.add(lesson.id);

      return [
        {
          printed: extra === 0,
          stage: {
            id: stageId,
            slug: stageSlug,
            title: stageTitle,
            position: stagePosition,
            trackSlug: slug,
          },
          lesson: {
            ...lesson,
            urlSlug: lessonPublicSlug(lesson.slug, lesson.courseSlug),
          },
        },
      ];
    },
  );
}
