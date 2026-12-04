import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { Deployment, migrate } from "../fixtures";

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

  if (!item) {
    throw new Error("Questão de teste ausente.");
  }

  fixture.archive.questions = [{ ...item, sourceKey, statement }];
  fixture.generate();
  migrate(db);
  fixture.apply(db);
  const rows = fixture.rows<{ statement: ContentBlock[] }>("questions");
  const stored = db
    .query<{ statement: string }, [string]>(
      "SELECT statement FROM questions WHERE source_key=?",
    )
    .get(sourceKey);

  expect(stored).not.toBeNull();
  const blocks = JSON.parse(stored?.statement ?? "null");
  expect(rows[0]?.statement).toEqual(blocks);

  return blocks;
}
