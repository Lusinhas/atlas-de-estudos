import { areaSchema } from "@atlas/core";

import { invalid, isRow, type Row } from "../../../../runtime";
import type { Registry } from "./registry";

export async function relations(registry: Registry, kind: string, row: Row) {
  const input = { ...row };

  if (kind === "lessons" && row.course && row.module) {
    if (!isRow(row.course) || !isRow(row.module)) {
      invalid();
    }

    const {
      slug,
      title,
      area,
      description = "",
      position = 0,
      level = "livre",
    } = row.course;

    if (
      !areaSchema.safeParse(area).success ||
      typeof title !== "string" ||
      typeof row.module.title !== "string"
    ) {
      invalid();
    }

    const courseId = await registry.named("courses", {
      slug,
      title,
      area,
      description,
      position,
      level,
    });
    input.moduleId = await registry.named(
      "modules",
      {
        courseId,
        slug: row.module.slug,
        title: row.module.title,
        position: row.module.position ?? 0,
        description: row.module.description ?? "",
      },
      courseId,
    );
  }

  for (const [field, lookup, table, column] of [
    ["examId", "examSourceKey", "exams", "source_key"],
    ["institutionId", "institutionSlug", "institutions", "slug"],
    ["subjectId", "subjectSlug", "subjects", "slug"],
    ["topicId", "topicSlug", "subjects", "slug"],
    ["coverAssetId", "coverKey", "assets", "key"],
  ] as const) {
    if (row[lookup]) {
      input[field] = await registry.find(table, column, row[lookup]);

      if (!input[field]) {
        invalid("Referência ausente no pacote.");
      }
    }
  }

  if (kind === "questions" && Array.isArray(input.choices)) {
    input.choices = await Promise.all(
      input.choices.map(async (choice: unknown) => {
        if (!isRow(choice)) {
          invalid();
        }

        if (!choice.assetKey) {
          return choice;
        }

        const assetId = await registry.find("assets", "key", choice.assetKey);

        if (!assetId) {
          invalid("Arquivo da alternativa ausente.");
        }

        return { ...choice, assetId };
      }),
    );
  }

  return input;
}
