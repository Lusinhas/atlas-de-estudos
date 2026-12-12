import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { type Item, QuestionGroup, type Result } from "~/ui/question";

const item: Item = {
  id: "2",
  prompt: "Se 1 cm representa 10 m, quantos metros correspondem a 2 cm?",
  choices: ["20", "200"],
};

function card(answer?: string, result?: Result) {
  return renderToStaticMarkup(
    createElement(QuestionGroup, {
      item,
      number: 2,
      total: 3,
      answer,
      result,
      select: () => {},
      disabled: !!result,
    }),
  );
}

test("cada questão é uma folha com cabeçalho, enunciado e bolhas de resposta", () => {
  const html = card("A");

  expect(html).toStartWith(
    '<div class="question-sheet"><fieldset class="question-sheet-set">',
  );
  expect(html).toContain(
    '<legend class="question-sheet-head"><span class="visually-hidden">Questão 2 de 3</span>',
  );
  expect(html).toContain("<span>Questão</span> <b>2</b><span> de 3</span>");
  expect(html).toContain('<strong class="question-bubble">A</strong>');
  expect(html).toContain('name="2" checked="" value="A"');
  expect(html).not.toContain("question-response");
});

test("a correção marca a escolha errada, o gabarito e a explicação na própria folha", () => {
  const result = { id: "2", correct: false, answer: "A", explanation: "Multiplique." };
  const html = card("B", result);

  expect(html).toContain('<div class="question-sheet" data-grade="false">');
  expect(html).toContain('<span class="visually-hidden">Questão 2 de 3, </span>');
  expect(html).toContain("Incorreta</span></legend>");
  expect(html).toContain('<label class="question-option" data-grade="true">');
  expect(html).toContain('<label class="question-option" data-grade="false">');
  expect(html).toContain('class="question-pen" data-kind="wrong"');
  expect(html).toContain("<span>Gabarito</span>");
  expect(html).toContain(
    '<div class="question-response" data-grade="false" role="status" tabindex="-1">',
  );
  expect(html).toContain("Você marcou B.");
  expect(html).toContain("Multiplique.");
  expect(html.match(/Gabarito/g)).toHaveLength(1);
  expect(html).toContain('<legend class="question-legend">Escolha uma alternativa');
});

test("uma tentativa sem sucesso não revela o gabarito das outras alternativas", () => {
  const html = card("B", { id: "2", correct: false });

  expect(html).toContain('<label class="question-option" data-grade="false">');
  expect(html).not.toContain('data-grade="true"');
  expect(html).not.toContain("Gabarito");
});
