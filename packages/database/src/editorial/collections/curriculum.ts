import { areaSchema } from "@atlas/core";
import {
  created,
  define,
  id,
  identity,
  integer,
  listing,
  optionalId,
  text,
} from "../contracts";

export const courses = define(
  {
    ...identity,
    ...listing,
    area: areaSchema,
    coverAssetId: optionalId,
    level: text,
    ...created,
  },
  [{ field: "cover_asset_id", table: "assets" }],
);

export const modules = define({ ...identity, courseId: id, ...listing, ...created }, [
  { field: "course_id", table: "courses" },
]);

export const courseLessons = define(
  { courseId: id, lessonId: id, position: integer },
  [
    { field: "course_id", table: "courses" },
    { field: "lesson_id", table: "lessons" },
  ],
  ["course_id", "lesson_id"],
);
