import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CheckField, checkProblem } from "~/features/editor/check";
import { values } from "~/features/editor/fields";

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
  const html = renderToStaticMarkup(
    createElement(CheckField, { title: "Pergunta rápida", value: check }),
  );

  expect(html).toContain("Para remover a pergunta, deixe os campos em branco.");
  expect(html).toContain('<fieldset name="check" tabindex="-1"');
  expect(html).toContain('<legend class="visually-hidden">Pergunta rápida</legend>');
  expect(html).toContain(
    'name="check-A" rows="1" maxLength="200" placeholder="Texto da alternativa">15 m',
  );
  expect(html).toMatch(/<input(?=[^>]*value="A")(?=[^>]*checked="")[^>]*>/);
  expect(html).toContain('name="check-explanation"');
  expect(html).not.toContain('name="check-C"');
  expect(html).toContain("Adicionar alternativa");
});

test("a aula sem pergunta explica a escolha antes do enunciado", () => {
  const html = renderToStaticMarkup(
    createElement(CheckField, { title: "Pergunta rápida", value: null }),
  );

  expect(html).toMatch(/<header[^>]*>.*Se quiser, inclua uma pergunta.*<\/header>/);
  expect(html).not.toContain("Para remover a pergunta");
});
