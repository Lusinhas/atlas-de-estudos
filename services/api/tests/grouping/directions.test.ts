import { expect, test } from "bun:test";

import { questionReading } from "../../src/archive/grouping";
import { paragraph, source, subitems } from "./index";

test("o comando antecede os subitens da prova", () => {
  const command = paragraph("A partir do texto e de seus conhecimentos, responda:");
  const original = { context: [source, command], statement: [subitems] };
  const corrected = questionReading(original);

  expect(corrected.context).toEqual([source]);
  expect(corrected.statement).toEqual([command, subitems]);
  expect(questionReading(corrected)).toEqual(corrected);
  expect(original.context).toEqual([source, command]);
});

test("separa a instrução da última frase do apoio", () => {
  const introduction = "A fonte situa a obra no século XIX.";
  const direction = "Com base no excerto e em seus conhecimentos,";
  const context = [source, paragraph(`${introduction} ${direction}`)];
  const corrected = questionReading({ context, statement: [subitems] });

  expect(corrected.context).toEqual([source, paragraph(introduction)]);
  expect(corrected.statement).toEqual([paragraph(direction), subitems]);
});

test("preserva narração, citação e complemento que não inicia subitens", () => {
  const quoted = { type: "quote", text: "Com base no texto, responda:" };
  const narrative = paragraph("Sobre a instrução «responda», há dois pareceres.");

  for (const block of [quoted, narrative]) {
    const original = { context: [source, block], statement: [subitems] };

    expect(questionReading(original)).toEqual(original);
  }

  const original = { context: [source, narrative], statement: [paragraph("A obra…")] };

  expect(questionReading(original)).toEqual(original);
});
