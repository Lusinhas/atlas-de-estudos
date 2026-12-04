import { bankExamples, type StudyDocument } from "@atlas/db";
import { z } from "zod";
import type { SourceQuestion } from "../source";

const file = z.record(z.string().min(1), bankExamples);
type Entries = z.infer<typeof file>;
type Adaptation = StudyDocument["examples"][number];

export class ExampleCatalog {
  constructor(private readonly lessons: Entries) {}

  static async load() {
    const path = new URL("../../../data/examples.json", import.meta.url);
    const data: unknown = await Bun.file(path).json();

    return new ExampleCatalog(file.parse(data));
  }

  collect(keys: Set<string>) {
    for (const entries of Object.values(this.lessons)) {
      for (const item of entries) {
        keys.add(item.sourceKey);
      }
    }
  }

  forLesson(key: string, adapted: Adaptation[], bank: Map<string, SourceQuestion>) {
    const items = this.lessons[key];

    if (!adapted.length && !items) {
      return;
    }

    if (!items || !adapted.length) {
      throw new Error(`Seleção editorial sem correspondência: ${key}`);
    }

    const unique = new Set(adapted.map((item) => item.sourceKey ?? item.sourceId));
    const editions = new Set<string>();

    for (const item of adapted) {
      const source = bank.get(item.sourceId);

      if (!source) {
        throw new Error(`Origem da adaptação ausente: ${item.sourceId}`);
      }

      editions.add(edition(source));
    }

    for (const item of items) {
      const found = bank.get(item.sourceKey);

      if (
        !found?.eligible ||
        found.sourceKey !== item.sourceKey ||
        unique.has(item.sourceKey)
      ) {
        throw new Error(
          `Origem de exemplo indisponível ou duplicada: ${key} / ${item.sourceKey}`,
        );
      }

      unique.add(item.sourceKey);
      editions.add(edition(found));
    }

    if (unique.size < 10 || editions.size < 10) {
      throw new Error(`A seleção exige dez questões distintas de dez edições: ${key}`);
    }

    return items;
  }
}

function edition(source: SourceQuestion) {
  return `${source.board.trim().toLocaleLowerCase("pt-BR")}:${source.year}`;
}
