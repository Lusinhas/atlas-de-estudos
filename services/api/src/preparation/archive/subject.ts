import { join } from "node:path";
import { read } from "../source";
import {
  type Chapter,
  chapters,
  type Directory,
  type Family,
  families,
  type Theory,
} from "./schemas";

export class Subject {
  readonly chapters: Map<string, Chapter>;
  readonly openings: Map<string, string[]>;
  readonly examples = new Map<string, Family[]>();
  readonly theory = new Map<string, Theory>();

  private constructor(directory: Directory, subject: string, records: Family[]) {
    const items = [...directory.chapters, ...directory.extras, ...directory.additions];
    this.chapters = new Map(items.map((item) => [item.title, item]));
    this.openings = new Map(
      directory.editions.map((item) => [item.unit, item.opening]),
    );

    for (const entry of directory.theory) {
      if (entry.subject !== subject || this.theory.has(entry.chapter)) {
        throw new Error(`Teoria ambígua: ${subject} / ${entry.chapter}`);
      }

      this.theory.set(entry.chapter, entry);
    }

    for (const record of records) {
      this.addExamples(record);
    }
  }

  static async load(root: string, course: string, subject: string) {
    const directory = await read(
      join(root, "derivados", `aulas-${course}.json`),
      chapters,
    );
    const name = course === "lingua-portuguesa" ? "portugues" : course;
    const path = join(root, "exemplos-banco", `${name}.json`);
    const records = (await Bun.file(path).exists()) ? await read(path, families) : [];

    return new Subject(directory, subject, records);
  }

  collect(needed: Set<string>) {
    for (const chapter of this.chapters.values()) {
      for (const item of [...chapter.recommendedQuestions, ...chapter.examQuestions]) {
        if (item.id) {
          needed.add(item.id);
        }
      }
    }

    for (const families of this.examples.values()) {
      for (const family of families) {
        needed.add(family.sourceId);
      }
    }
  }

  private addExamples(record: Family) {
    for (const title of record.lessons) {
      const matched = this.examples.get(title) ?? [];

      matched.push(record);
      this.examples.set(title, matched);
    }
  }
}
