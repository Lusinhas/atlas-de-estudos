import { expect, test } from "bun:test";
import { display, values } from "../src/features/editor/fields";

test("unchanged rich blocks and choice metadata survive unrelated edits", () => {
  const content = [{ type: "image", asset: { key: "ilustracao.png" } }];
  const choices = [{ letter: "A", content, assetId: "recurso" }];
  const item = { title: "Questão", statement: content, choices };
  const form = new FormData();
  form.set("title", "Revisão da questão");
  form.set("statement", display(item.statement));
  form.set("choice-A", display(content));

  expect(values(form, ["title", "statement", "choices"], item)).toEqual({
    title: "Revisão da questão",
  });
});

test("clearing a publication date sends an explicit null", () => {
  const form = new FormData();
  form.set("publication", "draft");

  expect(
    values(form, ["publication"], { publishedAt: "2026-01-01T12:00:00Z" }),
  ).toEqual({ publishedAt: null });
});
