import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { type Item, QuestionGroup, type Result } from "~/features/study/questions";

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

  expect(html).toStartWith('<div class="st-qsheet"><fieldset class="st-qsheet-set">');
  expect(html).toContain(
    '<legend class="st-qsheet-head"><span class="visually-hidden">Questão 2 de 3</span>',
  );
  expect(html).toContain("<span>Questão</span> <b>02</b><span> de 03</span>");
  expect(html).toContain('<strong class="st-bubble">A</strong>');
  expect(html).toContain('name="2" checked="" value="A"');
  expect(html).not.toContain("st-response");
});

test("a correção marca a escolha errada, o gabarito e a explicação na própria folha", () => {
  const result = { id: "2", correct: false, answer: "A", explanation: "Multiplique." };
  const html = card("B", result);

  expect(html).toContain('<div class="st-qsheet" data-grade="false">');
  expect(html).toContain('<span class="visually-hidden">Questão 2 de 3, </span>');
  expect(html).toContain("Incorreta</span></legend>");
  expect(html).toContain('<label class="st-option option-box" data-grade="true">');
  expect(html).toContain('<label class="st-option option-box" data-grade="false">');
  expect(html).toContain('class="pr-pen" data-kind="wrong"');
  expect(html).toContain("<span>Gabarito</span>");
  expect(html).toContain(
    '<div class="st-response" data-grade="false" role="status" tabindex="-1">',
  );
  expect(html).toContain("Você marcou B.");
  expect(html).toContain("Multiplique.");
});

test("uma tentativa sem sucesso não revela o gabarito das outras alternativas", () => {
  const html = card("B", { id: "2", correct: false });

  expect(html).toContain('<label class="st-option option-box" data-grade="false">');
  expect(html).not.toContain('data-grade="true"');
  expect(html).not.toContain("Gabarito");
});
