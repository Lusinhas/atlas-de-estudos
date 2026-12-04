import { join } from "node:path";
import { assetRefSchema } from "@atlas/core";
import { z } from "zod";
import { records } from "./files";

const text = z.string();
const course = z.object({ slug: text, title: text });
const lesson = z.object({
  sourceKey: text,
  courseSlug: text,
  title: text,
  moduleSlug: text,
  content: z
    .object({
      type: text,
      text: text.optional(),
      level: z.int().optional(),
      role: text.optional(),
      asset: assetRefSchema.optional(),
    })
    .array()
    .transform((blocks) => ({
      text: new Set(blocks.flatMap((block) => block.text ?? [])),
      figures: blocks.flatMap((block) => block.asset ?? []),
      blocks,
    })),
});
export type Lesson = z.infer<typeof lesson>;

export async function courses(root: string) {
  const subjects = new Map<string, string>();

  for await (const item of records(join(root, "courses.ndjson"), course)) {
    subjects.set(item.title, item.slug);
  }

  return subjects;
}

export async function lessons(root: string) {
  const items: Lesson[] = [];

  for await (const item of records(join(root, "lessons.ndjson"), lesson)) {
    items.push(item);
  }

  return items;
}
