import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { display, Input, values } from "~/features/editor/fields";

test("uma revisão do texto mantém a ordem publicada e os vínculos das alternativas", () => {
  const choices = ["F", "C", "A"].map((letter) => ({
    letter,
    assetId: `figura-${letter}`,
    content: [{ type: "paragraph", text: letter }],
  }));
  const form = new FormData();

  for (const choice of choices) {
    form.set(`choice-${choice.letter}`, display(choice.content));
  }
  form.set("choice-C", "Revisada");

  expect(values(form, ["choices"], { choices })).toEqual({
    choices: [
      choices[0],
      { ...choices[1], content: [{ type: "paragraph", text: "Revisada" }] },
      choices[2],
    ],
  });
});

test("os tipos renderizados pelo editor preservam o contrato dos valores ao salvar", () => {
  const form = new FormData();
  form.set("year", "2026");
  form.set("code", "0002");
  form.set("context", "Primeira linha.\n\nSegunda linha.");

  expect(values(form, ["year", "code", "context"])).toEqual({
    year: 2026,
    code: "0002",
    context: [
      { type: "paragraph", text: "Primeira linha." },
      { type: "paragraph", text: "Segunda linha." },
    ],
  });

  const empty = new FormData();
  expect(
    values(empty, ["year", "context"], { year: 2026, context: ["Antes"] }),
  ).toEqual({
    year: null,
    context: [],
  });

  const year = renderToStaticMarkup(
    createElement(Input, { name: "year", value: 2026 }),
  );
  const code = renderToStaticMarkup(
    createElement(Input, { name: "code", value: "0002" }),
  );
  expect(year).toContain('type="number"');
  expect(code).toContain('type="text"');
});
