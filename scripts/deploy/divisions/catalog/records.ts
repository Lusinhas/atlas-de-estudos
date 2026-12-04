import { existsSync, readdirSync, readFileSync } from "node:fs";
import { type ContentBlock, contentSchema } from "@atlas/core";
import { z } from "zod";
import { plainText } from "../../runtime";

const text = z.string().trim().min(1);
const content = z.custom<ContentBlock[]>(
  (blocks) => contentSchema.safeParse(blocks).success,
);
const snapshot = z.object({
  title: text,
  content,
  subtitle: z.string().nullable().optional(),
  kind: text.optional(),
});
const part = snapshot.extend({
  id: z.uuid(),
  sourceKey: text,
  slug: text,
  kind: text,
  subtitle: z.string().nullable(),
  readingMinutes: z.int().positive(),
  tags: z.array(text),
  revisions: z.array(z.object({ block: z.int().nonnegative(), from: text })).optional(),
});
const pair = z.object({
  before: snapshot.array().min(1),
  parts: z.tuple([part, part]),
});

export type Part = z.infer<typeof part>;
export type Snapshot = z.infer<typeof snapshot>;
export type Division = z.infer<typeof pair> & { course: string };

export function divisions() {
  const root = new URL("../../../../services/api/data/divisions/", import.meta.url);
  const result: Division[] = [];
  const ids = new Set<string>();
  const keys = new Set<string>();
  const slugs = new Set<string>();

  if (!existsSync(root)) {
    return result;
  }

  const files = readdirSync(root).filter((name) => name.endsWith(".json"));

  for (const file of files.sort()) {
    const entries = JSON.parse(readFileSync(new URL(file, root), "utf8"));

    for (const entry of pair.array().parse(entries)) {
      for (const row of entry.parts) {
        reserve(ids, row.id);
        reserve(keys, row.sourceKey);
        reserve(slugs, row.slug);
      }

      result.push({ ...entry, course: file.slice(0, -5) });
    }
  }

  return result;
}

function reserve(values: Set<string>, value: string) {
  if (values.has(value)) {
    throw new Error(`Identidade repetida nas divisões de aula: ${value}`);
  }

  values.add(value);
}

export function fields(part: Part) {
  return {
    title: part.title,
    subtitle: part.subtitle,
    kind: part.kind,
    content: part.content,
    reading_minutes: part.readingMinutes,
    search_text: [plainText(part.content), ...part.tags].filter(Boolean).join(" "),
  };
}
