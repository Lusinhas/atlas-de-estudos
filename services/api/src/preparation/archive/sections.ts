import { join } from "node:path";
import { z } from "zod";
import { read } from "../source";

const text = z.string().min(1);
const lesson = z.object({
  subject: text,
  title: text,
  sections: text.array().min(1),
  paragraphs: text.array().min(1),
});

export type Section = { title: string; text: string };

export class LessonSections {
  private readonly subjects = new Map<string, Map<string, Section[]>>();

  static async load(root: string) {
    const items = await read(join(root, "aulas.json"), lesson.array());
    const archive = new LessonSections();

    for (const item of items) {
      archive.add(item);
    }

    return archive;
  }

  forSubject(name: string): ReadonlyMap<string, Section[]> {
    return this.subjects.get(name) ?? new Map();
  }

  private add(item: z.infer<typeof lesson>) {
    const chapters = this.subjects.get(item.subject) ?? new Map<string, Section[]>();

    if (chapters.has(item.title) || item.sections.length !== item.paragraphs.length) {
      throw new Error(`Seções ambíguas: ${item.subject} / ${item.title}`);
    }

    const sections = item.sections.map((title, index) => {
      const text = item.paragraphs[index];

      if (!text) {
        throw new Error(`Texto ausente: ${item.title} / ${title}`);
      }

      return { title, text };
    });

    chapters.set(item.title, sections);
    this.subjects.set(item.subject, chapters);
  }
}
