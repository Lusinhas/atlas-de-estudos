import { assessmentReference } from "../assessments";
import { define, encoded, key, studyDocument } from "../contracts";

export const lessonStudies = define(
  { sourceKey: key, document: encoded(studyDocument) },
  [
    { field: "source_key", table: "lessons", target: "source_key" },
    {
      field: "document",
      path: "$.unit.lessons",
      item: "$.sourceKey",
      table: "lessons",
      target: "source_key",
    },
    ...["$.examples", "$.adaptations"].map((path) => ({
      field: "document",
      path,
      item: "$.sourceKey",
      table: "questions",
      target: "source_key",
    })),
    {
      field: "document",
      path: "$.bankExamples",
      item: "$.sourceKey",
      table: "questions",
      target: "source_key",
      condition: `parent.has_solution=1 AND parent.kind<>'redacao' AND EXISTS
        (SELECT 1 FROM question_solutions s WHERE s.question_id=parent.id)`,
    },
    {
      field: "document",
      path: "$.assessment",
      item: "$.sourceKey",
      table: "questions",
      target: "source_key",
      condition: assessmentReference("parent"),
    },
    {
      field: "document",
      path: "$.application.sourceKey",
      table: "questions",
      target: "source_key",
    },
  ],
  ["source_key"],
);

export const courseStudyOrders = define(
  {
    courseSlug: key,
    lessons: encoded(
      key.array().refine((lessons) => new Set(lessons).size === lessons.length),
    ),
  },
  [
    { field: "course_slug", table: "courses", target: "slug" },
    { field: "lessons", path: "$", table: "lessons", target: "source_key" },
  ],
  ["course_slug"],
);
