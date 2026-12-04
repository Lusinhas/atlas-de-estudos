import { papers } from "./papers";
import { study } from "./study";

const moduleId = "00000000-0000-4000-8000-000000000002";
const lessonId = "00000000-0000-4000-8000-000000000003";
const createdAt = "2026-02-28T09:00:00.000Z";
export const course = {
  id: "00000000-0000-4000-8000-000000000001",
  slug: "arte",
  title: "Arte",
  area: "linguagens",
  description: "",
  coverAssetId: null,
  level: "livre",
  position: 1,
  createdAt,
};
const title = {
  title: "Leitura",
  slug: "leitura",
  description: "",
  position: 1,
  createdAt,
};

export const fixture = {
  courses: [course],
  modules: [{ ...title, id: moduleId, courseId: course.id }],
  course_lessons: [
    {
      courseId: course.id,
      lessonId,
      position: 1,
    },
  ],
  ...papers(createdAt),
  training_tracks: [
    {
      ...title,
      id: "00000000-0000-4000-8000-000000000006",
      coverAssetId: null,
      area: null,
    },
  ],
  training_stages: [
    {
      ...title,
      id: "00000000-0000-4000-8000-000000000007",
      trackId: "00000000-0000-4000-8000-000000000006",
    },
  ],
  training_items: [
    {
      id: "00000000-0000-4000-8000-000000000008",
      stageId: "00000000-0000-4000-8000-000000000007",
      kind: "lesson",
      lessonId,
      questionId: null,
      essayPromptId: null,
      position: 0,
      note: null,
      createdAt,
    },
  ],
  lesson_studies: [study],
  course_study_orders: [{ courseSlug: course.slug, lessons: '[ "lesson-key" ]' }],
};

export async function seedLesson(db: D1Database) {
  await db
    .prepare(`INSERT INTO lessons(id, source_key, module_id, slug, title,
    content, created_at) VALUES (?,'lesson-key',?,'luz',
    'Luz','[]',?)`)
    .bind(lessonId, moduleId, createdAt)
    .run();
}
