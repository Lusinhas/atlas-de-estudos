import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  type CladoNode,
  collectClade,
  computeDegrees,
  Graph,
  memberStatus,
  toRoman,
} from "~/ui/visuals/graph";

function renderGraph(item: unknown, caption?: string) {
  return renderToStaticMarkup(createElement(Graph, { item, caption }));
}

test("computeDegrees calcula graus em grafos não orientados, orientados e laços", () => {
  const nodes = [{ id: "A" }, { id: "B" }, { id: "C" }, { id: "D" }];
  const eulerEdges = [
    { from: "A", to: "B", directed: false },
    { from: "B", to: "C", directed: false },
    { from: "C", to: "D", directed: false },
    { from: "D", to: "A", directed: false },
    { from: "A", to: "C", directed: false },
  ];
  const degrees = computeDegrees(nodes, eulerEdges);

  expect(degrees.A.total).toBe(3);
  expect(degrees.B.total).toBe(2);
  expect(degrees.C.total).toBe(3);
  expect(degrees.D.total).toBe(2);

  const directed = computeDegrees(
    [{ id: "q0" }, { id: "q1" }],
    [
      { from: "q0", to: "q1", directed: true },
      { from: "q1", to: "q1", directed: true },
      { from: "q0", to: "inexistente", directed: true },
    ],
  );

  expect(directed.q0).toEqual({ total: 1, in: 0, out: 1 });
  expect(directed.q1).toEqual({ total: 3, in: 2, out: 1 });
});

test("collectClade reúne táxons, nós descendentes e sinapomorfias do clado monofilético", () => {
  const vertebrates: CladoNode = {
    id: "vertebrados",
    label: "Vertebrados",
    trait: "Coluna vertebral",
    children: [
      { id: "peixes", label: "Peixes" },
      {
        id: "tetrapodes",
        label: "Tetrápodes",
        trait: "Quatro membros",
        children: [
          { id: "anfibios", label: "Anfíbios" },
          {
            id: "amniotas",
            label: "Amniotas",
            trait: "Âmnio",
            children: [
              { id: "repteis", label: "Répteis" },
              {
                id: "mamiferos",
                label: "Mamíferos",
                trait: "Glândulas mamárias",
              },
            ],
          },
        ],
      },
    ],
  };

  const amniotaClade = collectClade(vertebrates, "amniotas");

  expect(amniotaClade).not.toBeNull();
  expect(amniotaClade?.ancestorLabel).toBe("Amniotas");
  expect(amniotaClade?.unitingTrait).toBe("Âmnio");
  expect(amniotaClade?.nodeIds).toEqual(["amniotas", "repteis", "mamiferos"]);
  expect(amniotaClade?.taxa).toEqual(["Répteis", "Mamíferos"]);
  expect(amniotaClade?.traits).toEqual(["Âmnio", "Glândulas mamárias"]);

  const rootClade = collectClade(vertebrates, "vertebrados");

  expect(rootClade?.taxa).toEqual(["Peixes", "Anfíbios", "Répteis", "Mamíferos"]);
  expect(rootClade?.traits).toEqual([
    "Coluna vertebral",
    "Quatro membros",
    "Âmnio",
    "Glândulas mamárias",
  ]);

  const leafClade = collectClade(vertebrates, "mamiferos");

  expect(leafClade?.taxa).toEqual(["Mamíferos"]);
  expect(collectClade(vertebrates, "inexistente")).toBeNull();
});

test("memberStatus e toRoman convertem convenções genéticas corretamente", () => {
  expect(memberStatus({ affected: true, carrier: false })).toBe("Afetado");
  expect(memberStatus({ affected: true, carrier: true })).toBe("Afetado");
  expect(memberStatus({ affected: false, carrier: true })).toBe("Portador");
  expect(memberStatus({ affected: false, carrier: false })).toBe("Não afetado");

  expect(toRoman(1)).toBe("I");
  expect(toRoman(2)).toBe("II");
  expect(toRoman(3)).toBe("III");
  expect(toRoman(4)).toBe("IV");
  expect(toRoman(9)).toBe("IX");
});

test("renderiza grafo network euleriano com 4 vértices, graus e aresta curva ponderada", () => {
  const html = renderGraph(
    {
      layout: "network",
      title: "Trilha euleriana em quatro vértices",
      showDegrees: true,
      nodes: [
        { id: "A", label: "A", at: [0, 0], tone: "accent", note: "Vértice inicial." },
        { id: "B", label: "B", at: [6, 0], tone: "area" },
        { id: "C", label: "C", at: [6, 4], tone: "success", badge: "fim" },
        { id: "D", label: "D", at: [0, 4], tone: "warning" },
      ],
      edges: [
        { from: "A", to: "B", weight: "3" },
        { from: "B", to: "C", weight: "5" },
        { from: "C", to: "D", weight: "4" },
        { from: "D", to: "A", weight: "2" },
        { from: "A", to: "C", weight: "7", curve: 0.45, directed: true, dashed: true },
      ],
    },
    "Dois vértices de grau ímpar admitem trilha euleriana aberta.",
  );

  expect(html).toContain("visual-graph");
  expect(html).toContain("visual-graph-network");
  expect(html).toContain('viewBox="0 0 600 340"');
  expect(html).toContain("g=3");
  expect(html).toContain("g=2");
  expect(html).toContain("Q ");
  expect(html).toContain('stroke-dasharray="6 4"');
  expect(html).toContain("marker-end");
  expect(html).toContain(">7<");
  expect(html).toContain("fim");
  expect(html).toContain("2 de grau ímpar");
  expect(html).toContain("Trilha euleriana em quatro vértices");
  expect(html).toContain("Dois vértices de grau ímpar");
});

test("renderiza cladograma de vertebrados com apomorfias e controles de clado", () => {
  const html = renderGraph({
    layout: "cladogram",
    title: "Filogenia dos vertebrados",
    root: {
      id: "vertebrados",
      label: "Vertebrados",
      trait: "Coluna vertebral",
      children: [
        { id: "peixes", label: "Peixes" },
        {
          id: "tetrapodes",
          label: "Tetrápodes",
          trait: "Quatro membros",
          children: [
            { id: "anfibios", label: "Anfíbios" },
            {
              id: "amniotas",
              label: "Amniotas",
              trait: "Âmnio",
              traitTone: "success",
              children: [
                { id: "repteis", label: "Répteis" },
                {
                  id: "mamiferos",
                  label: "Mamíferos",
                  trait: "Glândulas mamárias",
                  traitTone: "warning",
                  note: "Endotérmicos com pelos.",
                },
              ],
            },
          ],
        },
      ],
    },
  });

  expect(html).toContain("visual-graph-cladogram");
  expect(html).toContain("graph-clado-svg");
  expect(html).toContain("Coluna vertebral");
  expect(html).toContain("Âmnio");
  expect(html).toContain("Glândulas mamárias");
  expect(html).toContain("Peixes");
  expect(html).toContain("Anfíbios");
  expect(html).toContain("Répteis");
  expect(html).toContain("Mamíferos");
  expect(html).toContain("graph-clado-tick");
  expect(html).toContain("Nó ancestral Amniotas");
  expect(html).toContain("4 táxons, 4 caracteres derivados");
});

test("renderiza heredograma de três gerações com afetado, portador, união e prole", () => {
  const html = renderGraph({
    layout: "pedigree",
    title: "Herança autossômica recessiva",
    generations: [
      {
        members: [
          {
            id: "1",
            label: "I-1",
            sex: "male",
            carrier: true,
            partner: "2",
            note: "Aa",
          },
          {
            id: "2",
            label: "I-2",
            sex: "female",
            carrier: true,
            partner: "1",
            note: "Aa",
          },
        ],
      },
      {
        members: [
          {
            id: "3",
            label: "II-1",
            sex: "female",
            affected: true,
            parents: ["1", "2"],
            partner: "4",
            note: "aa",
          },
          { id: "4", label: "II-2", sex: "male", partner: "3", note: "Aa" },
          {
            id: "5",
            label: "II-3",
            sex: "male",
            deceased: true,
            parents: ["1", "2"],
            note: "A_",
          },
        ],
      },
      {
        members: [
          {
            id: "6",
            label: "III-1",
            sex: "male",
            affected: true,
            parents: ["3", "4"],
            note: "aa",
          },
          {
            id: "7",
            label: "III-2",
            sex: "unknown",
            carrier: true,
            parents: ["3", "4"],
            note: "Aa",
          },
        ],
      },
    ],
  });

  expect(html).toContain("visual-graph-pedigree");
  expect(html).toContain("graph-pedigree-svg");
  expect(html).toContain(">I<");
  expect(html).toContain(">II<");
  expect(html).toContain(">III<");
  expect(html).toContain("<clipPath");
  expect(html).toContain("clip-path=");
  expect(html).toContain("graph-pedigree-deceased");
  expect(html).toContain("graph-pedigree-line");
  expect(html).toContain("I-1, Masculino, Portador");
  expect(html).toContain("II-1, Feminino, Afetado");
  expect(html).toContain("III-2, Sexo indefinido, Portador");
  expect(html).toContain("3 gerações, 7 indivíduos");
});

test("renderiza fallback vazio quando os dados do grafo são ausentes ou inválidos", () => {
  const emptyDefault = renderGraph({});
  const emptyNetwork = renderGraph({ layout: "network", nodes: [] });
  const emptyClado = renderGraph({ layout: "cladogram", root: {} });
  const emptyPedigree = renderGraph({ layout: "pedigree", generations: [] });

  expect(emptyDefault).toContain("graph-empty");
  expect(emptyDefault).toContain("Sem dados para exibir o grafo.");
  expect(emptyNetwork).toContain("graph-empty");
  expect(emptyClado).toContain("Sem dados para exibir o cladograma.");
  expect(emptyPedigree).toContain("Sem dados para exibir o heredograma.");
});

test("network dispõe vértices sem coordenadas automaticamente e curva arestas paralelas", () => {
  const html = renderGraph({
    layout: "network",
    nodes: [
      { id: "p", label: "Produtores" },
      { id: "c1", label: "Herbívoros", at: [5, 2] },
      { id: "c2", label: "Carnívoros" },
    ],
    edges: [
      { from: "p", to: "c1", directed: true, weight: "energia" },
      { from: "c1", to: "p", directed: true, weight: "nutrientes" },
      { from: "c1", to: "c2", directed: true },
    ],
  });

  expect(html).toContain("Produtores");
  expect(html).toContain("Herbívoros");
  expect(html).toContain("Carnívoros");
  expect(html).toContain("energia");
  expect(html).toContain("nutrientes");
  expect(html).toContain("Q ");
});
