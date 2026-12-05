import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ContentBlock } from "@atlas/core";
import { databaseTest as test } from "../../inputs/bun";
import { Deployment, migrate } from "../fixtures";
import { isolatedCatalog } from "../history/catalog";

const gymnastics = "unicamp-2005-discursiva-fisica-01";
const original = graph("media/521974746f96c3bd2b4a340e.webp");
const enlarged = graph("media/846b975ab874ddc739263d6c.webp", "Eixos e unidades");
const different = graph("media/outro.webp");
const prompt: ContentBlock = {
  type: "paragraph",
  role: "body",
  text: "Leia o gráfico.",
};

test("a questão da Unicamp usa o gráfico ampliado na posição do original", () => {
  const initial = [prompt, original, different, prompt, enlarged];
  const corrected = [prompt, enlarged, different, prompt];

  expect(project(gymnastics, initial)).toEqual(corrected);
  expect(project(gymnastics, corrected)).toEqual(corrected);
});

test("figuras distintas e questões sem o par conhecido conservam a composição", () => {
  const other = [original, different, enlarged];
  const single = [original, different];

  expect(project("outra-questao", other)).toEqual(other);
  expect(project(gymnastics, single)).toEqual(single);
});

function graph(key: string, caption?: string): ContentBlock {
  const asset = caption ? { key, alt: "Gráfico", caption } : { key, alt: "Gráfico" };

  return { type: "figure", layout: "wide", asset };
}

function project(sourceKey: string, statement: ContentBlock[]) {
  using fixture = new Deployment();
  using db = new Database(":memory:");
  const item = fixture.archive.questions[0];
  const exam = fixture.archive.exams[0];

  if (!item || !exam) {
    throw new Error("Caderno de teste ausente.");
  }

  const cwd = isolatedCatalog(fixture);
  const data = join(cwd, "services/api/data");
  const booklet = `${exam.sourceKey}.json`;
  const solution = {
    author: "Atlas de Estudos",
    kind: "editorial",
    steps: [prompt],
    parts: [],
    why: null,
    title: null,
    sourceProvider: null,
    sourcePage: null,
    sourceUrl: null,
  };
  const question = {
    ...item,
    sourceKey,
    statement,
    kind: "discursiva",
    hasSolution: true,
    sourceUrl: "https://example.org/prova.pdf",
    solution,
  };
  const { manifest, institutions, subjects } = fixture.archive;
  mkdirSync(join(data, "booklets"));
  writeFileSync(
    join(data, "booklets", booklet),
    JSON.stringify({
      exam,
      questions: [question],
    }),
  );
  writeFileSync(
    join(data, "booklets.json"),
    JSON.stringify({
      ...manifest,
      institutions,
      subjects,
      files: [booklet],
      moves: [],
    }),
  );

  migrate(db);
  db.exec(fixture.editionSql(cwd));
  const stored = db
    .query<{ statement: string }, [string]>(
      "SELECT statement FROM questions WHERE source_key=?",
    )
    .get(sourceKey);

  expect(stored).not.toBeNull();
  const blocks = JSON.parse(stored?.statement ?? "null");

  return blocks;
}
