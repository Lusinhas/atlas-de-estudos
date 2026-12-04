import { areaSchema, institutionSlugSchema } from "@atlas/core";
import { z } from "zod";
import { invalid } from "../../../../../runtime";
import { schemas } from "../../../../editor/write/schemas";
import type { resources } from "../../catalog";

const identity = z.object({ id: z.uuid(), createdAt: z.iso.datetime() });
const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-+[a-z0-9]+)*$/u)
  .max(500);
const optional = z.string().nullable();
const integer = z.int().nonnegative();
const relations = {
  institutions: identity.extend({
    slug: institutionSlugSchema,
    name: z.string().min(1),
    shortName: z.string().min(1),
  }),
  subjects: identity.extend({
    slug,
    name: z.string().min(1),
    area: areaSchema,
    parentId: z.uuid().nullable(),
    position: integer,
  }),
  assets: identity.extend({
    key: z.string(),
    path: z.string(),
    bytes: integer,
    mime: z.string(),
    alt: z.string(),
    sourcePath: optional,
    caption: optional,
    credit: optional,
    blurhash: optional,
    width: integer.nullable(),
    height: integer.nullable(),
  }),
  exams: schemas.exams.merge(identity).extend({ questionCount: integer }),
  essays: schemas.essays.merge(identity),
  lessons: schemas.lessons.merge(identity).extend({
    searchText: z.string(),
    publishedAt: z.union([z.iso.datetime(), z.iso.date()]).nullable(),
  }),
  questions: schemas.questions.merge(identity).extend({
    statementText: z.string(),
    hasSolution: z.union([z.literal(0), z.literal(1)]),
  }),
};

export function validate(
  name: keyof typeof resources,
  records: Record<string, unknown>[],
) {
  const seen = new Set<string>();

  for (const row of records) {
    const result = relations[name].safeParse(row);

    if (!result.success || seen.has(result.data.id)) {
      invalid(`Registro inválido na seção ${name}.`);
    }

    seen.add(result.data.id);

    if (name === "questions") {
      children(row);
    }
  }
}

function children(row: Record<string, unknown>) {
  const choices = z
    .array(z.object({ id: z.uuid(), letter: z.string() }))
    .safeParse(row.choices);
  const solution = identity.nullable().safeParse(row.solution);

  if (
    !choices.success ||
    !solution.success ||
    new Set(choices.data.map((item) => item.letter)).size !== choices.data.length
  ) {
    invalid("Alternativas ou resolução inválidas.");
  }
}
