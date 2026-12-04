import { readdir } from "node:fs/promises";
import type { StudyDocument } from "@atlas/db";
import { z } from "zod";

const text = z.string().trim().min(1);
const entry = z.object({
  sourceKey: text,
  board: text,
  year: z.int().positive(),
  number: z.int().positive(),
  focus: text,
  support: text.nullish().default(null),
  credit: text.nullish().default(null),
  situation: text.nullish().default(null),
  prompt: text,
  method: text,
  steps: z.array(text).min(1),
  answer: text,
  answerParts: z.array(text).default([]),
});

const course = z.object({
  entries: z.record(text, entry),
  lessons: z.record(text, z.array(text).min(10)),
});

type Adaptations = NonNullable<StudyDocument["adaptations"]>;

export class Practice {
  private readonly lessons = new Map<string, Adaptations>();

  static async load() {
    const directory = new URL("../../../data/practice/", import.meta.url);
    const practice = new Practice();

    for (const name of (await readdir(directory)).sort()) {
      if (name.endsWith(".json")) {
        const data = await Bun.file(new URL(name, directory)).json();
        practice.include(course.parse(data));
      }
    }

    return practice;
  }

  forLesson(key: string) {
    return this.lessons.get(key);
  }

  private include({ entries, lessons }: z.infer<typeof course>) {
    for (const [lesson, ids] of Object.entries(lessons)) {
      const signatures = new Set<string>();
      const examples = ids.map((id) => {
        const item = entries[id];

        if (!item) {
          throw new Error(`Exemplo ausente: ${lesson} / ${id}`);
        }

        const signature = JSON.stringify([item.support, item.situation, item.prompt]);
        signatures.add(signature);

        return { ...item, sourceId: item.sourceKey };
      });

      if (signatures.size !== ids.length || this.lessons.has(lesson)) {
        throw new Error(`Seleção de exemplos repetida: ${lesson}`);
      }

      this.lessons.set(lesson, examples);
    }
  }
}
