import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  CorrectionActions,
  Feedback,
} from "../../src/pages/learn/mastery/challenge/feedback";
import { CheckItem } from "../../src/pages/learn/mastery/challenge/item";
import { renderRoute } from "../render/route";
import { href, id, passed, plan } from "./index";

test("editorial and original bank questions preserve choices without showing a key", () => {
  const item = plan.items[0];

  if (!item) {
    throw new Error("Missing assessment");
  }

  const select = () => {};
  const editorial = renderToStaticMarkup(
    <CheckItem item={item} index={1} select={select} />,
  );
  const rich = {
    id: "prova",
    questionId: id,
    context: null,
    assets: [],
    statement: [
      { type: "paragraph" as const, role: "body" as const, text: "Qual é a medida?" },
    ],
    choices: [
      {
        letter: "A" as const,
        asset: null,
        content: [
          { type: "paragraph" as const, role: "body" as const, text: "Dez metros." },
        ],
      },
    ],
  };
  const bank = renderToStaticMarkup(
    <CheckItem item={rich} index={0} select={select} />,
  );

  expect(editorial).toContain("Questão 2 de 3");
  expect(editorial).toContain("Quem narra a cena?");
  expect(editorial.match(/type="radio"/gu)).toHaveLength(3);
  expect(bank).toContain("Qual é a medida?");
  expect(bank).toContain("Dez metros.");
  expect(bank).not.toContain("Gabarito");
});

test("the corrected review identifies each result and preserves individual feedback", () => {
  const result = {
    ...passed,
    items: passed.items.map((item) => ({
      ...item,
      explanation: "Observe quem conta a história.",
    })),
  };
  const html = renderToStaticMarkup(<Feedback result={result} plan={plan} />);

  expect(html).toContain("2 de 3 respostas corretas.");
  expect(html).toContain("Questão 3 · Incorreta");
  expect(html).toContain("Observe quem conta a história.");
});

test("the current plan supplies only the item text and controls before correction", () => {
  const item = plan.items[0];

  if (!item) {
    throw new Error("Missing assessment");
  }

  const html = renderToStaticMarkup(
    <CheckItem item={item} index={0} value="B" busy select={() => {}} />,
  );

  expect(html).toContain('<fieldset class="masteryItem" disabled="">');
  expect(html).toMatch(/value="B"|checked=""/u);
  expect(html).not.toContain("Respostas corretas");
});

test("a failed try shows the score and review targets without any answers or hints", () => {
  for (const correct of [0, 1]) {
    const result = {
      ...passed,
      passed: false as const,
      correct,
      items: passed.items
        .map((item, i) => ({
          ...item,
          correct: i < correct,
          explanation: "Trecho que revelaria o gabarito.",
        }))
        .reverse(),
    };
    const html = renderToStaticMarkup(<Feedback result={result} plan={plan} />);

    expect(html).toContain(`${correct} de 3`);
    expect(html).toContain(
      correct ? "Reveja as questões 2 e 3." : "Reveja as questões 1, 2 e 3.",
    );
    expect(html).not.toContain("Resposta:");
    expect(html).not.toContain("Trecho que revelaria");
  }
});

test("students can revisit theory or make a fresh attempt after failing", async () => {
  const element = (
    <CorrectionActions
      passed={false}
      busy={false}
      failed={false}
      completed={true}
      href={href}
      save={() => {}}
      restart={() => {}}
    />
  );
  const html = await renderRoute({ path: href, element }, `${href}?modo=exercicios`);

  expect(html).toContain(`href="${href}"`);
  expect(html).toContain("Voltar à teoria");
  expect(html).toContain("Refazer verificação");
  expect(html).not.toContain("Abrir Aula rápida");
});
