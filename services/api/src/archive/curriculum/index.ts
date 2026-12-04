import { readings } from "../courses/readings";
import { stageAssignments } from "./assignments";

export { restoreActivities } from "./activities";
export { stageAssignments, stagePosition } from "./assignments";
export { coursePlan } from "./catalog";
export { readingAdjustments } from "./membership";

export async function courseNavigation(
  db: D1Database,
  course: { id: string; slug: string },
  id: string,
) {
  const sequence = await stageAssignments(db, course.slug);

  if (!sequence.length) {
    return null;
  }

  const current = sequence.find(({ lesson }) => lesson.id === id);
  const assigned = sequence.map(({ lesson }) => lesson.id);

  if (current) {
    return { stage: current.stage, edges: adjacent(assigned, id) };
  }

  const claimed = new Set(assigned);
  const courseReadings = await readings(db, course.id);
  const complements = courseReadings
    .map((lesson) => lesson.id)
    .filter((id) => !claimed.has(id));

  return { stage: null, edges: adjacent(complements, id) };
}

function adjacent(ordered: string[], id: string) {
  const index = ordered.indexOf(id);

  if (index < 0) {
    return null;
  }

  return {
    previous: ordered[index - 1] ?? null,
    next: ordered[index + 1] ?? null,
    position: index + 1,
    total: ordered.length,
  };
}
