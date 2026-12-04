import { contentSchema } from "@atlas/core";
import { z } from "zod";
import { key, nullable, quantity, text } from "../format";

const topic = {
  slug: key,
  title: text,
  description: text,
  position: quantity,
};

export const course = z.looseObject({ ...topic, area: key, level: key });

export const module = z.looseObject({ ...topic, courseSlug: key });

export const lesson = z.looseObject({
  sourceKey: key,
  courseSlug: key,
  moduleSlug: key,
  slug: key,
  title: text,
  subtitle: nullable,
  content: contentSchema,
  position: quantity,
  publishedAt: nullable,
  kind: key.default("base"),
});

export const courseLesson = z.looseObject({
  courseSlug: key,
  lessonSlug: key,
  position: quantity,
});

export const track = z.looseObject({ ...topic, area: nullable });

const item = z.looseObject({
  kind: key,
  position: quantity,
  lessonSlug: nullable,
  questionSourceKey: nullable,
  essayPromptSourceKey: nullable,
  note: nullable,
});

export const stage = z.looseObject({ ...topic, trackSlug: key, items: item.array() });
