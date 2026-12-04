import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { contentSchema } from "@atlas/core";

import { lessonNotation } from "../../../services/api/src/archive/notation";
import { revise } from "../reading";
import { referenceMarkers } from "../reading/markers";
import { archive, entry } from "./files";

type Header = {
  lessonEdits: number;
  lessonBases?: Record<string, string[]>;
  files: { lessons: string };
};

type Edit = {
  sourceKey: string;
  before: string;
  previous?: string;
  content: unknown;
  bankExamples?: unknown;
};

export function review(input: string, output: string, source: string) {
  if (resolve(input) === resolve(output)) {
    throw new Error("Use caminhos distintos para a edição de origem e a nova.");
  }

  const header = entry(input, "manifest.json") as Header;
  const records = entry(input, "content/lessons.json") as Edit[];
  const subjects = courses(source);
  const bases = header.lessonBases ?? {};
  const stats = { lessons: records.length, revised: 0, blocks: 0 };

  if (header.lessonEdits !== 1 || header.files.lessons !== "content/lessons.json") {
    throw new Error("Informe um ZIP de revisão de aulas do Atlas.");
  }

  for (const row of records) {
    delete row.bankExamples;
    const course = subjects.get(row.sourceKey);

    if (!course) {
      throw new Error(`Disciplina ausente para ${row.sourceKey}`);
    }

    const blocks = contentSchema.parse(row.content);
    const drafted = blocks.map((block) => revise(block, course));
    const next = lessonNotation(row.sourceKey, "content", referenceMarkers(drafted));
    const changed = next.filter(
      (block, i) => JSON.stringify(block) !== JSON.stringify(blocks[i]),
    );

    if (changed.length) {
      const hashes = new Set(bases[row.sourceKey] ?? []);

      hashes.add(hash(row.content));

      if (drafted.some((block, i) => block !== next[i])) {
        hashes.add(hash(contentSchema.parse(drafted)));
      }

      hashes.delete(row.before);

      if (row.previous) {
        hashes.delete(row.previous);
      }

      if (hashes.size > 8) {
        throw new Error(`Número de versões de origem excedido em ${row.sourceKey}`);
      }

      bases[row.sourceKey] = [...hashes];
      row.content = contentSchema.parse(next);
      stats.blocks += changed.length;
      stats.revised++;
    }
  }

  archive(output, { ...header, lessonBases: bases }, records);

  return stats;
}

function courses(path: string) {
  const lessons = new Map<string, string>();

  for (const line of readFileSync(path, "utf8").trim().split("\n")) {
    const { sourceKey, courseSlug } = JSON.parse(line);

    lessons.set(sourceKey, courseSlug);
  }

  return lessons;
}

function hash(value: unknown) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}
