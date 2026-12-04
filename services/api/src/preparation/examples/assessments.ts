import { assessment } from "@atlas/db";
import { z } from "zod";
import type { Lesson, SourceQuestion } from "../source";

const catalog = z.record(z.string().min(1), assessment);

export class Assessments {
  private constructor(private readonly entries: z.infer<typeof catalog>) {}

  static async load(lessons: Lesson[], needed: Set<string>) {
    const url = new URL("../../../data/assessments.json", import.meta.url);
    const entries = catalog.parse(await Bun.file(url).json());
    const lessonKeys = new Set(lessons.map((item) => item.sourceKey));

    for (const [key, items] of Object.entries(entries)) {
      if (!lessonKeys.has(key)) {
        throw new Error(`Aferição sem aula: ${key}`);
      }

      for (const item of items) {
        if ("sourceKey" in item) {
          needed.add(item.sourceKey);
        }
      }
    }

    return new Assessments(entries);
  }

  forLesson(key: string, bank: Map<string, SourceQuestion>) {
    const entries = this.entries[key];

    if (!entries) {
      throw new Error(`Aula sem aferição: ${key}`);
    }

    for (const item of entries) {
      if ("sourceKey" in item && !bank.get(item.sourceKey)?.objective) {
        throw new Error(
          `Aferição sem questão objetiva válida: ${key} / ${item.sourceKey}`,
        );
      }
    }

    return entries;
  }
}
