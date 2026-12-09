import { expect, test } from "bun:test";
import type { Block, Study } from "~/features/lesson/publication";
import { hydrate, reading, serve } from "./support";

const paragraph = (text: string) => ({ type: "paragraph", text });

test("o trecho repetido no assunto em detalhes continua no estado", () => {
  const repeated = "A escala é a razão entre desenho e realidade.";
  const content: Block[] = [
    paragraph("Abertura da aula."),
    { type: "heading", level: 2, text: "Escala", id: "escala" },
    paragraph(repeated),
  ];
  const study = {
    concept: { definition: "Escala", sections: [{ title: "Escala", text: repeated }] },
  } as Study;
  const served = serve(reading(content, study));

  expect(served.state).toContain(repeated);
  expect(served.state).not.toContain("Abertura da aula.");
  expect(hydrate(served.html, served.stripped)).toBe(served.html);
});

test("a ideia do guia de fórmulas continua no estado", () => {
  const idea = "A escala divide o desenho pelo real.";
  const content: Block[] = [paragraph(idea), { type: "formula", tex: "x=y" }];
  const study = {
    formulaGuide: { idea, equations: ["e=d/D"], symbols: [["e", "escala"]] },
  } as Study;
  const served = serve(reading(content, study));

  expect(served.state).toContain(idea);
  expect(hydrate(served.html, served.stripped)).toBe(served.html);
});

test("uma página sem leitura estática envia o estado inteiro", () => {
  const data = reading([]);
  const served = serve(data);

  expect(served.html).not.toContain("data-prose");
  expect(served.state).toBe(JSON.stringify(data));
});
