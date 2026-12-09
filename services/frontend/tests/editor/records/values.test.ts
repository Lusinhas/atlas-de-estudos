import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { display, Input, values } from "~/features/editor/fields";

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

test("o gabarito e o formato de questões importadas continuam selecionados", () => {
  const value = [{ letter: "F" }, { letter: "II" }];
  const marked = (answer: string) =>
    renderToStaticMarkup(createElement(Input, { name: "choices", value, answer }));
  const radio = (letter: string) =>
    new RegExp(`<input(?=[^>]*value="${letter}")(?=[^>]*checked="")[^>]*>`);
  const kind = renderToStaticMarkup(
    createElement(Input, { name: "kind", value: "somatória" }),
  );

  expect(marked("F")).toMatch(radio("F"));
  expect(marked("F")).toContain("Marcar II como correta");
  expect(marked("F")).not.toMatch(radio(""));
  expect(marked("V")).toMatch(radio("V"));
  expect(marked("V")).toContain("Manter o gabarito importado (V)");
  expect(marked("")).toMatch(radio(""));
  expect(kind).toContain('<option value="somatória" selected="">somatória</option>');
});
