import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { contentSchema } from "@atlas/core";
import { studyDocument } from "@atlas/db";
import { z } from "zod";

const part = z.object({
  sourceKey: z.string(),
  title: z.string(),
  content: contentSchema,
});
const divisions = z.array(z.object({ parts: z.tuple([part, part]) }));
const directory = new URL("../../data/divisions/", import.meta.url);

test("cada divisão liga duas leituras com prática e verificação próprias", () => {
  using db = new Database(":memory:");
  db.exec(
    "CREATE TABLE course_study_orders(course_slug TEXT PRIMARY KEY,lessons TEXT)",
  );
  db.exec("CREATE TABLE lesson_studies(source_key TEXT PRIMARY KEY,document TEXT)");
  const seed = new URL("../../../../packages/database/data/study.sql", import.meta.url);
  db.exec(readFileSync(seed, "utf8"));

  const order = db.query<{ lessons: string }, [string]>(
    "SELECT lessons FROM course_study_orders WHERE course_slug=?",
  );
  const study = db.query<{ document: string }, [string]>(
    "SELECT document FROM lesson_studies WHERE source_key=?",
  );

  for (const file of readdirSync(directory)) {
    const course = file.replace(/\.json$/, "");
    const keys: string[] = JSON.parse(order.get(course)?.lessons ?? "[]");
    const contents = JSON.parse(readFileSync(new URL(file, directory), "utf8"));

    for (const { parts } of divisions.parse(contents)) {
      const [first, second] = parts;
      const start = keys.indexOf(first.sourceKey);
      expect(start, first.title).toBeGreaterThanOrEqual(0);
      expect(keys[start + 1]).toBe(second.sourceKey);

      for (const { sourceKey, title, content } of parts) {
        const row = study.get(sourceKey);
        const doc = studyDocument.parse(JSON.parse(row?.document ?? "null"));
        const exercise = content.some(
          (b) =>
            b.type === "heading" && b.level === 2 && b.text.startsWith("Exercício ·"),
        );

        expect(exercise, title).toBe(true);
        expect(doc.concept?.title).toBe(title);
        expect(doc.assessment?.length).toBe(3);
        expect(doc.adaptations?.length).toBeGreaterThanOrEqual(10);
      }
    }
  }
});
