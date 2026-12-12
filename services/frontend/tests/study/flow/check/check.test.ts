import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { gradeCheck, QuickCheck, readCheck } from "~/features/exercises/check";

const stored = {
  prompt:
    "Numa planta na escala 1:500, uma parede mede 3 cm. Qual é o comprimento real?",
  choices: [
    { letter: "A", content: "15 m" },
    { letter: "B", content: "150 m" },
  ],
  answer: "A",
  explanation: "Em 1:500, 3 cm representam 1.500 cm, ou seja, 15 m.",
};

test("a pergunta rápida lê as alternativas com letra do documento de estudo", () => {
  const check = readCheck(stored);

  expect(check?.answer).toBe("A");
  expect(check?.item).toEqual({
    id: "pergunta-rapida",
    prompt: stored.prompt,
    choices: [
      { letter: "A", content: "15 m" },
      { letter: "B", content: "150 m" },
    ],
  });
  expect(readCheck({ ...stored, choices: ["15 m", "150 m"] })?.item.choices).toEqual([
    { letter: "A", content: "15 m" },
    { letter: "B", content: "150 m" },
  ]);
});

test("uma pergunta incompleta ou com resposta desconhecida não aparece", () => {
  expect(readCheck(undefined)).toBeUndefined();
  expect(readCheck(null)).toBeUndefined();
  expect(readCheck({ ...stored, prompt: " " })).toBeUndefined();
  expect(readCheck({ ...stored, answer: "C" })).toBeUndefined();
  expect(readCheck({ ...stored, choices: [stored.choices[0]] })).toBeUndefined();
  expect(readCheck({ ...stored, choices: [...stored.choices, ""] })).toBeUndefined();
});

test("o aparelho corrige a escolha e devolve a resposta com a explicação", () => {
  const check = readCheck(stored);

  if (!check) {
    throw new Error("pergunta ausente");
  }

  expect(gradeCheck(check, "b")).toEqual({
    id: "pergunta-rapida",
    correct: false,
    answer: "A",
    explanation: stored.explanation,
  });
  expect(gradeCheck(check, "A").correct).toBe(true);
});

test("o cartão mostra o título legível, a nota discreta e as linhas com bolhas", () => {
  const check = readCheck(stored);

  if (!check) {
    throw new Error("pergunta ausente");
  }

  const html = renderToStaticMarkup(createElement(QuickCheck, { check }));

  expect(html).toContain('<section id="confira" class="st-recall"');
  expect(html).toContain("Confira o que você leu</h2>");
  expect(html).toContain('<span class="question-sheet-title">Pergunta rápida</span>');
  expect(html).toContain(
    '<span class="question-sheet-note">Não conta na verificação</span>',
  );
  expect(html).toContain('<strong class="question-bubble">A</strong>');
  expect(html).toContain('name="pergunta-rapida" value="B"');
  expect(html).not.toContain("question-response");
  expect(html).not.toContain("Responder de novo");
});
