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

test("blocos visuais interativos sem text continuam no estado e preservam o HTML", () => {
  const content: Block[] = [
    paragraph("Texto estático inicial."),
    { type: "heading", level: 2, text: "Visualizações", id: "visualizacoes" },
    {
      type: "chart",
      title: "Função quadrática",
      xRange: [-2, 2],
      series: [{ label: "f(x)", expression: "x^2" }],
    },
    {
      type: "model",
      title: "Cubo interativo",
      parts: [{ type: "box", size: [1, 1, 1] }],
    },
    {
      type: "mindmap",
      title: "Mapa de funções",
      root: {
        label: "Funções",
        children: [{ label: "Afim" }, { label: "Quadrática" }],
      },
    },
    {
      type: "diagram",
      layout: "flow",
      title: "Etapas do cálculo",
      steps: [{ label: "Entrada" }, { label: "Saída" }],
    },
    {
      type: "canvas",
      title: "Leitura na régua",
      width: 320,
      height: 120,
      elements: [{ type: "ruler", from: [20, 60], to: [300, 60], max: 10 }],
    },
    {
      type: "circuit",
      title: "Malha resistiva",
      components: [
        { type: "battery", from: [0, 1], to: [0, 0], label: "E" },
        { type: "resistor", from: [0, 0], to: [2, 0], label: "R1" },
      ],
    },
    {
      type: "molecule",
      title: "Molécula de água",
      formula: "H2O",
      atoms: [
        { id: "o", symbol: "O", at: [0, 0], lonePairs: 2 },
        { id: "h1", symbol: "H", at: [-0.8, 0.6] },
        { id: "h2", symbol: "H", at: [0.8, 0.6] },
      ],
      bonds: [
        { from: "o", to: "h1", order: 1 },
        { from: "o", to: "h2", order: 1 },
      ],
    },
    {
      type: "graph",
      layout: "network",
      title: "Rede de vértices",
      nodes: [
        { id: "A", label: "A", at: [0, 0] },
        { id: "B", label: "B", at: [4, 0] },
      ],
      edges: [{ from: "A", to: "B", weight: "2" }],
    },
  ];
  const served = serve(reading(content));

  expect(served.state).not.toContain("Texto estático inicial.");
  expect(served.state).toContain("Função quadrática");
  expect(served.state).toContain("Cubo interativo");
  expect(served.state).toContain("Mapa de funções");
  expect(served.state).toContain("Etapas do cálculo");
  expect(served.state).toContain("Leitura na régua");
  expect(served.state).toContain("Malha resistiva");
  expect(served.state).toContain("Molécula de água");
  expect(served.state).toContain("Rede de vértices");
  expect(served.html).toContain("visual-chart");
  expect(served.html).toContain("visual-model");
  expect(served.html).toContain("visual-mindmap");
  expect(served.html).toContain("visual-diagram");
  expect(served.html).toContain("visual-canvas");
  expect(served.html).toContain("visual-circuit");
  expect(served.html).toContain("visual-molecule");
  expect(served.html).toContain("visual-graph");
  expect(hydrate(served.html, served.stripped)).toBe(served.html);
});
