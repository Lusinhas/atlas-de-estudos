import { first, missing } from "../../runtime";
import { strategiesCourse } from "../collections/scope";
import { stageAssignments } from "../curriculum";
import { readings } from "./readings";
import { stagesForCourse } from "./stages";

export async function courseOutline(db: D1Database, slug: string) {
  const course = await first<{ id: string }>(
    db,
    `SELECT id,slug,title,area,description FROM courses WHERE slug=? AND slug<>?`,
    slug,
    strategiesCourse,
  );

  if (!course) {
    missing();
  }

  const [stages, items, links] = await Promise.all([
    stagesForCourse(db, slug),
    readings(db, course.id),
    stageAssignments(db, slug),
  ]);
  const remaining = new Map(items.map((reading) => [reading.id, reading]));
  const grouped = new Map(
    stages.map((stage) => [stage.id, { ...stage, lessons: [] as typeof items }]),
  );

  for (const link of links) {
    const reading = remaining.get(link.lesson.id);
    const stage = grouped.get(link.stage.id);

    if (reading && stage) {
      stage.lessons.push(reading);
      remaining.delete(link.lesson.id);
    }
  }

  return {
    course,
    stages: [...grouped.values()],
    complements: [...remaining.values()],
  };
}
