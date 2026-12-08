import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CheckField, checkProblem } from "~/features/editor/check";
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

const check = {
  prompt: "Numa planta na escala 1:500, uma parede mede 3 cm. Qual é o comprimento?",
  choices: [
    { letter: "A", content: "15 m" },
    { letter: "B", content: "150 m" },
  ],
  answer: "A",
  explanation: "Em 1:500, 3 cm representam 15 m.",
};

function quick(fields: Record<string, string>) {
  const form = new FormData();

  for (const [name, value] of Object.entries(fields)) {
    form.set(name, value);
  }

  return form;
}

test("a pergunta rápida vira alternativas com letra e só segue quando muda", () => {
  const form = quick({
    "check-prompt": check.prompt,
    "check-A": "15 m",
    "check-B": "150 m",
    "check-answer": "A",
    "check-explanation": check.explanation,
  });

  expect(values(form, ["check"])).toEqual({ check });
  expect(values(form, ["check"], { check })).toEqual({});
});

test("apagar todos os campos da pergunta rápida remove a pergunta", () => {
  expect(values(quick({}), ["check"], { check })).toEqual({ check: null });
  expect(values(quick({}), ["check"], { check: null })).toEqual({});
});

test("a pergunta rápida incompleta explica o que falta antes de salvar", () => {
  const base = {
    "check-prompt": check.prompt,
    "check-A": "15 m",
    "check-B": "150 m",
    "check-answer": "A",
    "check-explanation": check.explanation,
  };
  const refused = (change: Record<string, string>) => () =>
    values(quick({ ...base, ...change }), ["check"]);

  expect(refused({ "check-B": "" })).toThrow(`${checkProblem}: preencha de 2 a 5`);
  expect(refused({ "check-B": "", "check-C": "1,5 m" })).toThrow(checkProblem);
  expect(refused({ "check-answer": "C" })).toThrow("marque como correta");
  expect(refused({ "check-explanation": "" })).toThrow("escreva uma explicação");
  expect(refused({ "check-prompt": "x".repeat(501) })).toThrow("escreva um enunciado");
});

test("o formulário mostra a pergunta salva com a letra e a correta marcada", () => {
  const html = renderToStaticMarkup(createElement(CheckField, { value: check }));

  expect(html).toContain('<fieldset name="check" tabindex="-1"');
  expect(html).toContain('<legend class="visually-hidden">Pergunta rápida</legend>');
  expect(html).toContain(
    'name="check-A" rows="1" maxLength="200" placeholder="Opcional">15 m',
  );
  expect(html).toMatch(/<input(?=[^>]*value="A")(?=[^>]*checked="")[^>]*>/);
  expect(html).toContain('name="check-explanation"');
});
