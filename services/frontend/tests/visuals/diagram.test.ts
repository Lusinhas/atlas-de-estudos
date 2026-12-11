import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Diagram, resultantVector } from "~/ui/visuals/diagram";

function renderDiagram(item: unknown, caption?: string) {
  return renderToStaticMarkup(createElement(Diagram, { item, caption }));
}

test("resultantVector sums components from origin and head-to-tail vectors", () => {
  expect(resultantVector([{ to: [3, 0] }, { to: [0, 4] }])).toEqual({
    from: [0, 0],
    to: [3, 4],
    dx: 3,
    dy: 4,
    magnitude: 5,
  });

  expect(
    resultantVector([
      { from: [1, 2], to: [4, 2] },
      { from: [4, 2], to: [4, -2] },
    ]),
  ).toEqual({
    from: [0, 0],
    to: [3, -4],
    dx: 3,
    dy: -4,
    magnitude: 5,
  });

  expect(resultantVector([{ to: [2, -3] }, { to: [-2, 3] }])).toEqual({
    from: [0, 0],
    to: [0, 0],
    dx: 0,
    dy: 0,
    magnitude: 0,
  });

  expect(resultantVector([])).toEqual({
    from: [0, 0],
    to: [0, 0],
    dx: 0,
    dy: 0,
    magnitude: 0,
  });
});

test("renders linear flow diagram with connectors and note hint", () => {
  const html = renderDiagram(
    {
      layout: "flow",
      title: "Glicólise e respiração",
      steps: [
        {
          label: "Glicose",
          sublabel: "C6H12O6",
          arrow: "oxidação",
          tone: "accent",
          note: "Quebra inicial no citosol.",
        },
        {
          label: "Piruvato",
          sublabel: "2 moléculas",
          tone: "success",
        },
      ],
    },
    "Resumo metabólico",
  );

  expect(html).toContain("visual-diagram");
  expect(html).toContain("diagram-flow");
  expect(html).toContain("Glicose");
  expect(html).toContain("oxidação");
  expect(html).toContain("Piruvato");
  expect(html).toContain("Clique em qualquer etapa para ver os detalhes.");
  expect(html).toContain("Resumo metabólico");
});

test("renders branching DAG flow diagram with topological columns and arrows", () => {
  const html = renderDiagram({
    layout: "flow",
    title: "Decisão energética",
    steps: [
      { id: "piruvato", label: "Piruvato" },
      { id: "aerobico", label: "Ciclo de Krebs", tone: "success" },
      { id: "fermentacao", label: "Fermentação", tone: "warning" },
      { id: "atp", label: "ATP", note: "Saldo energético final." },
    ],
    edges: [
      { from: "piruvato", to: "aerobico", label: "com O2" },
      { from: "piruvato", to: "fermentacao", label: "sem O2", dashed: true },
      { from: "aerobico", to: "atp" },
      { from: "fermentacao", to: "atp" },
    ],
  });

  expect(html).toContain("diagram-dag");
  expect(html).toContain("diagram-dag-col");
  expect(html).toContain("<marker");
  expect(html).toContain("marker-end");
  expect(html).toContain('stroke-dasharray="5 4"');
  expect(html).toContain("com O2");
  expect(html).toContain("sem O2");
});

test("renders cycle diagram in 640x360 viewBox with center and arrows", () => {
  const html = renderDiagram({
    layout: "cycle",
    title: "Ciclo da água",
    center: "Ciclo hidrológico",
    steps: [
      {
        label: "Evaporação",
        arrow: "sobe",
        tone: "accent",
        note: "Aquecimento solar.",
      },
      { label: "Condensação", arrow: "nuvens", tone: "area" },
      { label: "Precipitação", arrow: "retorna", tone: "success" },
    ],
  });

  expect(html).toContain("diagram-cycle");
  expect(html).toContain('viewBox="0 0 640 360"');
  expect(html).toContain("Ciclo hidrológico");
  expect(html).toContain("Evaporação");
  expect(html).toContain("nuvens");
  expect(html).toContain("Precipitação");
  expect(html).toContain("Clique em qualquer etapa para ver os detalhes.");
});

test("renders grid diagram for Aa x Aa Punnett square", () => {
  const html = renderDiagram({
    layout: "grid",
    title: "Cruzamento Aa × Aa",
    corner: "Gametas",
    columns: ["A", "a"],
    rows: ["A", "a"],
    cells: [
      [
        {
          label: "AA",
          sublabel: "25%",
          tone: "success",
          note: "Homozigoto dominante.",
        },
        { label: "Aa", sublabel: "50%", tone: "accent", note: "Heterozigoto." },
      ],
      [
        { label: "Aa", sublabel: "50%", tone: "accent" },
        {
          label: "aa",
          sublabel: "25%",
          tone: "warning",
          note: "Homozigoto recessivo.",
        },
      ],
    ],
  });

  expect(html).toContain("diagram-grid");
  expect(html).toContain("Gametas");
  expect(html).toContain("diagram-cell");
  expect(html).toContain('data-tone="success"');
  expect(html).toContain("AA");
  expect(html).toContain("Aa");
  expect(html).toContain("aa");
  expect(html).toContain("Clique em uma célula para ver os detalhes.");
});

test("renders vectors diagram with resultant toggle and legend", () => {
  const withResultant = renderDiagram({
    layout: "vectors",
    title: "Composição de forças",
    xRange: [-1, 5],
    yRange: [-1, 5],
    xLabel: "Fx (N)",
    yLabel: "Fy (N)",
    resultant: true,
    vectors: [
      { to: [3, 0], label: "F1", tone: "accent", note: "Força horizontal." },
      { to: [0, 4], label: "F2", tone: "success", note: "Força vertical." },
    ],
  });

  expect(withResultant).toContain('viewBox="0 0 560 320"');
  expect(withResultant).toContain("Ocultar resultante");
  expect(withResultant).toContain('aria-pressed="true"');
  expect(withResultant).toContain("Resultante");
  expect(withResultant).toContain('stroke-dasharray="6 4"');
  expect(withResultant).toContain("Fx (N)");
  expect(withResultant).toContain("Fy (N)");
  expect(withResultant).toMatch(
    /<text class="diagram-axis-name"[^>]*y="312"[^>]*text-anchor="middle">Fx \(N\)<\/text>/,
  );
  expect(withResultant).toMatch(
    /<text class="diagram-axis-name"[^>]*y="18"[^>]*text-anchor="middle">Fy \(N\)<\/text>/,
  );
  expect(withResultant).toContain("Clique em um vetor para ver módulo e componentes.");

  const hiddenResultant = renderDiagram({
    layout: "vectors",
    resultant: false,
    vectors: [
      { to: [3, 0], label: "F1" },
      { to: [0, 4], label: "F2" },
    ],
  });

  expect(hiddenResultant).toContain("Mostrar resultante");
  expect(hiddenResultant).toContain('aria-pressed="false"');
});

test("renders scale diagram with staggered close stops and unit", () => {
  const html = renderDiagram({
    layout: "scale",
    title: "Escala de pH",
    min: 0,
    max: 14,
    unit: "pH",
    stops: [
      { at: 1, label: "Suco gástrico", tone: "danger", note: "Meio muito ácido." },
      { at: 6.8, label: "Saliva", tone: "warning" },
      { at: 7, label: "Água pura", tone: "success", note: "Meio neutro." },
      { at: 7.4, label: "Sangue", tone: "accent" },
      { at: 13, label: "Soda cáustica", tone: "area" },
    ],
  });

  expect(html).toContain("diagram-scale");
  expect(html).toContain("Unidade: pH");
  expect(html).toContain("Suco gástrico");
  expect(html).toContain("Água pura");
  expect(html).toContain("Sangue");
  expect(html).toContain('data-tier-y="104"');
  expect(html).toContain('data-tier-y="66"');
  expect(html).toContain('data-tier-y="28"');
  expect(html).toContain('class="diagram-scale-stems"');
  expect(html.indexOf('class="diagram-scale-stems"')).toBeLessThan(
    html.indexOf('class="diagram-scale-stop"'),
  );
  expect(html).toContain("Clique em um marcador para ver os detalhes.");
});

test("renders intervals sign chart with inferred bounds, infinities, open/closed points, and guides", () => {
  const html = renderDiagram({
    layout: "intervals",
    title: "Quadro de sinais de (x − 1) / (x + 2)",
    unit: "x",
    rows: [
      {
        label: "x − 1",
        segments: [
          { from: "-inf", to: 1, sign: "-", note: "Negativo antes de x = 1." },
          { from: 1, to: "+inf", sign: "+", note: "Positivo após x = 1." },
        ],
        points: [{ at: 1, open: false, label: "raiz", note: "Anula o numerador." }],
      },
      {
        label: "x + 2",
        segments: [
          { from: "-inf", to: -2, sign: "-" },
          { from: -2, to: "+inf", sign: "+" },
        ],
        points: [{ at: -2, open: true, note: "Anula o denominador." }],
      },
      {
        label: "Quociente",
        segments: [
          { from: "-inf", to: -2, sign: "+", note: "Quociente positivo." },
          { from: -2, to: 1, sign: "-", note: "Quociente negativo." },
          { from: 1, to: "+inf", sign: "+", note: "Quociente positivo." },
        ],
        points: [
          { at: -2, open: true, tone: "danger", note: "Fora do domínio." },
          { at: 1, open: false, tone: "success", note: "Pertence à solução." },
        ],
      },
    ],
  });

  expect(html).toContain("diagram-intervals");
  expect(html).toContain("diagram-intervals-pill");
  expect(html).toContain('rx="6"');
  expect(html).toContain("diagram-intervals-guide");
  expect(html).toContain('stroke-dasharray="4 3"');
  expect(html).toContain('data-dir="left"');
  expect(html).toContain('data-dir="right"');
  expect(html).toContain('data-open="true"');
  expect(html).toContain('data-open="false"');
  expect(html).toContain('fill="var(--surface)"');
  expect(html).toContain("x − 1");
  expect(html).toContain("x + 2");
  expect(html).toContain("Quociente");
  expect(html).toContain("−");
  expect(html).toContain("+");
  expect(html).toContain("Unidade: x");
  expect(html).toContain("Clique em um trecho ou ponto para ver os detalhes.");

  const segHitHeight = /class="diagram-intervals-hit"[^>]*height:([0-9.]+)%/.exec(
    html,
  )?.[1];

  expect(Number(segHitHeight)).toBeCloseTo((22 / 224) * 100, 2);

  const singleRow = renderDiagram({
    layout: "intervals",
    rows: [
      {
        label: "Solução",
        segments: [{ from: -2, to: 3, fromOpen: true, toOpen: false }],
      },
    ],
  });

  expect(singleRow).toContain('data-open="true"');
  expect(singleRow).toContain('data-open="false"');

  const multiHeight = Number(/viewBox="0 0 640 (\d+)"/.exec(html)?.[1] ?? 0);
  const singleHeight = Number(/viewBox="0 0 640 (\d+)"/.exec(singleRow)?.[1] ?? 0);

  expect(multiHeight).toBeGreaterThan(singleHeight);
});

test("renders compare diagram with structured side-by-side columns and clickable pairs", () => {
  const html = renderDiagram({
    layout: "compare",
    title: "Mitose × Meiose",
    columns: [
      {
        title: "Mitose",
        subtitle: "Divisão equacional",
        tone: "accent",
        items: [
          {
            label: "Divisões",
            value: "1",
            note: "Mantém o número cromossômico da célula-mãe.",
          },
          { label: "Células-filhas", value: "2 idênticas (2n)" },
        ],
      },
      {
        title: "Meiose",
        subtitle: "Divisão reducional",
        tone: "area",
        items: [
          {
            label: "Divisões",
            value: "2",
            note: "Meiose I reduz a ploidia; Meiose II separa cromátides.",
          },
          { label: "Células-filhas", value: "4 haploides (n)" },
        ],
      },
    ],
  });

  expect(html).toContain("diagram-compare");
  expect(html).toContain('data-cols="2"');
  expect(html).toContain("diagram-compare-col");
  expect(html).toContain("diagram-compare-head");
  expect(html).toContain("Mitose");
  expect(html).toContain("Divisão equacional");
  expect(html).toContain("Meiose");
  expect(html).toContain("Divisões:");
  expect(html).toContain("2 idênticas (2n)");
  expect(html).toContain("4 haploides (n)");
  expect(html).toContain("Clique em um item para ver os detalhes.");

  const threeColsNoNotes = renderDiagram({
    layout: "compare",
    columns: [
      { title: "Sólido", items: [{ label: "Forma", value: "Definida" }] },
      { title: "Líquido", items: [{ label: "Forma", value: "Variável" }] },
      { title: "Gasoso", items: [{ label: "Forma", value: "Ocupa o recipiente" }] },
    ],
  });

  expect(threeColsNoNotes).toContain('data-cols="3"');
  expect(threeColsNoNotes).not.toContain("visual-note");
});

test("renders empty fallback cleanly for invalid or empty diagram items", () => {
  const emptyObj = renderDiagram({});
  const emptyFlow = renderDiagram({ layout: "flow", steps: [] });
  const badScale = renderDiagram({
    layout: "scale",
    min: 10,
    max: 5,
    stops: [{ at: 7, label: "X" }],
  });
  const emptyIntervals = renderDiagram({ layout: "intervals", rows: [] });
  const badIntervals = renderDiagram({
    layout: "intervals",
    min: 5,
    max: 2,
    rows: [{ label: "x", points: [{ at: 3 }] }],
  });
  const emptyCompare = renderDiagram({
    layout: "compare",
    columns: [{ title: "Vazia", items: [] }],
  });
  const nullItem = renderDiagram(null);
  const undefItem = renderDiagram(undefined);

  for (const html of [
    emptyObj,
    emptyFlow,
    badScale,
    emptyIntervals,
    badIntervals,
    emptyCompare,
    nullItem,
    undefItem,
  ]) {
    expect(html).toContain("visual-diagram");
    expect(html).toContain("diagram-empty");
    expect(html).toContain("Sem dados para exibir o diagrama.");
  }
});

test("handles cyclic flow edges safely and omits visual-note without notes", () => {
  const html = renderDiagram({
    layout: "flow",
    steps: [
      { id: "a", label: "Início" },
      { id: "b", label: "Revisão" },
    ],
    edges: [
      { from: "a", to: "b" },
      { from: "b", to: "a", label: "retorno" },
    ],
  });

  expect(html).toContain("diagram-dag");
  expect(html).toContain("retorno");
  expect(html).not.toContain("visual-note");
});
