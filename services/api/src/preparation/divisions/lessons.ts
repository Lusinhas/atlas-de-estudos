import { readdir } from "node:fs/promises";
import { type StudyDocument, studyDocument } from "@atlas/db";
import { z } from "zod";

import type { Practice } from "../practice";
import type { Seed } from "../seed";

const part = z.object({ sourceKey: z.string().min(1), study: studyDocument });
const division = z.object({ parts: z.tuple([part, part]) });
type Part = z.infer<typeof part>;

export class DividedLessons {
  private readonly pairs = new Map<string, [Part, Part]>();

  static async load() {
    const directory = new URL("../../../data/divisions/", import.meta.url);
    const lessons = new DividedLessons();
    const seen = new Set<string>();

    for (const name of (await readdir(directory)).sort()) {
      if (!name.endsWith(".json")) {
        continue;
      }

      const file = await Bun.file(new URL(name, directory)).json();

      for (const { parts } of division.array().parse(file)) {
        for (const { sourceKey } of parts) {
          if (seen.has(sourceKey)) {
            throw new Error(`Aula repetida na divisão: ${sourceKey}`);
          }

          seen.add(sourceKey);
        }

        lessons.pairs.set(parts[0].sourceKey, parts);
      }
    }

    return lessons;
  }

  expand(keys: string[]) {
    const current = new Set(keys);

    return keys.flatMap((key) => {
      const next = this.pairs.get(key)?.[1].sourceKey;

      return next && !current.has(next) ? [key, next] : [key];
    });
  }

  write(
    seed: Seed,
    key: string,
    fallback: StudyDocument,
    practice: Practice,
    positions: ReadonlyMap<string, number>,
  ) {
    const parts = this.pairs.get(key) ?? [{ sourceKey: key, study: fallback }];

    for (const { sourceKey, study } of parts) {
      const position = positions.get(sourceKey);
      const order = study.unit?.lessons.map((lesson) => lesson.sourceKey) ?? [];
      const unit = study.unit && {
        ...study.unit,
        lessons: this.expand(order).map((item) => ({ sourceKey: item })),
      };

      seed.lesson(
        sourceKey,
        studyDocument.parse({
          ...study,
          unit,
          ...(position && { coursePosition: position, courseTotal: positions.size }),
          adaptations: practice.forLesson(sourceKey),
        }),
      );
    }
  }
}
