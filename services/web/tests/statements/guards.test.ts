import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { questionStatement } from "../../src/ui/material/statements";

function paragraph(text: string): ContentBlock {
  return { type: "paragraph", role: "body", text };
}

test("printed markers, broken lines, shared tables and TeX remain in reading order", () => {
  const figure: ContentBlock = { type: "table", headers: ["t"], rows: [["12"]] };
  const continued = paragraph("ao fim de \\(t=12\\) segundos.");
  const input = [
    paragraph("Determine:"),
    paragraph("(a) A distância\napós a largada."),
    figure,
    paragraph("(b) A velocidade do corpo"),
    continued,
    paragraph("(c) O período entre os pontos."),
  ];
  const group = questionStatement({ kind: "discursiva", statement: input });

  expect(group.map((block) => block.type)).toEqual([
    "paragraph",
    "subitems",
    "table",
    "subitems",
  ]);
  expect(group[2]).toBe(figure);
  expect(group[1]).toEqual({
    type: "subitems",
    items: [{ label: "(a)", blocks: [paragraph("A distância\napós a largada.")] }],
  });
  expect(group[3]).toEqual({
    type: "subitems",
    items: [
      { label: "(b)", blocks: [paragraph("A velocidade do corpo"), continued] },
      { label: "(c)", blocks: [paragraph("O período entre os pontos.")] },
    ],
  });
});

test("objectives, cited lists, equations, blank answer templates and lone labels survive", () => {
  const options = ["a) Calcule o valor.", "b) Explique o resultado."].map(paragraph);
  expect(questionStatement({ kind: "objetiva", statement: options })).toBe(options);

  for (const statement of [
    ["A) O primeiro valor.", "B) O segundo valor."].map(paragraph),
    ["Determine a soma.", "(a) \\(x+1\\)", "(b) \\(x+2\\)"].map(paragraph),
    ["Material da folha", "a)", "b)"].map(paragraph),
    [paragraph("a) Explique o movimento."), paragraph("c) Calcule a altura.")],
    [...options, { type: "source", text: "Documento histórico." } as const],
    [{ type: "quote", text: "a) Qual será?\nb) Como saber?" } as const],
  ]) {
    expect(questionStatement({ kind: "discursiva", statement })).toBe(statement);
  }
});
