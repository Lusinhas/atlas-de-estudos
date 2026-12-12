import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Diagram, resultantVector } from "~/ui/visuals/diagram";
import { computeDagGeometry } from "~/ui/visuals/diagram/flow";
import {
  buildTicks,
  placeScaleStops,
  placeVectorLabels,
} from "~/ui/visuals/diagram/vectors";

type RenderedVector = {
  label: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  labelX: number;
  labelY: number;
  pillX: number;
  pillY: number;
  pillWidth: number;
  pillHeight: number;
};

function renderDiagram(item: unknown, caption?: string) {
  return renderToStaticMarkup(createElement(Diagram, { item, caption }));
}

function parseVectorGroups(html: string): RenderedVector[] {
  const groups = [...html.matchAll(/<g class="diagram-vector"[^>]*>(.*?)<\/g>/g)];

  return groups.map(([, inner]) => {
    const line = inner.match(
      /<line x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"/,
    );
    const pill = inner.match(
      new RegExp(
        '<rect class="diagram-vector-pill" x="([^"]+)" y="([^"]+)" ' +
          'width="([^"]+)" height="([^"]+)" rx="4"',
      ),
    );
    const label = inner.match(
      /<text class="diagram-vector-label" x="([^"]+)" y="([^"]+)"[^>]*>([^<]+)<\/text>/,
    );

    if (!line || !pill || !label) {
      throw new Error(`Missing vector geometry in group: ${inner}`);
    }

    return {
      label: label[3],
      x1: Number(line[1]),
      y1: Number(line[2]),
      x2: Number(line[3]),
      y2: Number(line[4]),
      labelX: Number(label[1]),
      labelY: Number(label[2]),
      pillX: Number(pill[1]),
      pillY: Number(pill[2]),
      pillWidth: Number(pill[3]),
      pillHeight: Number(pill[4]),
    };
  });
}

function pointToSegmentDist(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));

  return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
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

test("places vector labels away from colliding shafts and renders label pills", () => {
  const html = renderDiagram({
    layout: "vectors",
    title: "Soma de forças no plano cartesiano",
    resultant: true,
    vectors: [
      { to: [3, 1], label: "F₁", tone: "accent" },
      { to: [1, 2], label: "F₂", tone: "success" },
    ],
  });
  const vectors = parseVectorGroups(html);
  const f1 = vectors.find((vector) => vector.label === "F₁");
  const f2 = vectors.find((vector) => vector.label === "F₂");
  const res = vectors.find((vector) => vector.label === "Resultante");

  expect(vectors).toHaveLength(3);
  expect(f1).toBeDefined();
  expect(f2).toBeDefined();
  expect(res).toBeDefined();

  if (!f1 || !f2 || !res) {
    return;
  }

  const f1ShaftYAtLabelX =
    f1.y1 + ((f1.labelX - f1.x1) / (f1.x2 - f1.x1)) * (f1.y2 - f1.y1);
  const f2ShaftXAtLabelY =
    f2.x1 + ((f2.labelY - f2.y1) / (f2.y2 - f2.y1)) * (f2.x2 - f2.x1);
  const resShaftYAtLabelX =
    res.y1 + ((res.labelX - res.x1) / (res.x2 - res.x1)) * (res.y2 - res.y1);
  const f1DistToResultant = pointToSegmentDist(
    f1.labelX,
    f1.labelY,
    res.x1,
    res.y1,
    res.x2,
    res.y2,
  );
  const mirroredF1Y = f1ShaftYAtLabelX - (f1.labelY - f1ShaftYAtLabelX);
  const mirroredDistToResultant = pointToSegmentDist(
    f1.labelX,
    mirroredF1Y,
    res.x1,
    res.y1,
    res.x2,
    res.y2,
  );

  expect(f1.labelY).toBeGreaterThan(f1ShaftYAtLabelX + 10);
  expect(f1DistToResultant).toBeGreaterThan(30);
  expect(f1DistToResultant).toBeGreaterThan(mirroredDistToResultant * 2);
  expect(f2.labelX).toBeLessThan(f2ShaftXAtLabelY - 10);
  expect(res.labelY).toBeLessThan(resShaftYAtLabelX - 15);

  for (let i = 0; i < vectors.length; i += 1) {
    for (let j = i + 1; j < vectors.length; j += 1) {
      const a = vectors[i];
      const b = vectors[j];
      const overlapX =
        Math.min(a.pillX + a.pillWidth, b.pillX + b.pillWidth) -
        Math.max(a.pillX, b.pillX);
      const overlapY =
        Math.min(a.pillY + a.pillHeight, b.pillY + b.pillHeight) -
        Math.max(a.pillY, b.pillY);

      expect(overlapX > 0 && overlapY > 0).toBe(false);
    }
  }
});

test("placeVectorLabels separates identical vectors inside plot bounds", () => {
  const plot = { left: 80, top: 30, width: 400, height: 240 };
  const placed = placeVectorLabels(
    [
      { id: "a", from: [120, 220], to: [320, 120], label: "F₁" },
      { id: "b", from: [120, 220], to: [320, 120], label: "F₂" },
      { id: "zero", from: [120, 220], to: [120, 220], label: "Resultante" },
    ],
    plot,
    { x: 120, y: 220 },
  );

  expect(placed).toHaveLength(3);

  for (const box of placed) {
    expect(box.x).toBeGreaterThanOrEqual(plot.left + 16);
    expect(box.x).toBeLessThanOrEqual(plot.left + plot.width - 16);
    expect(box.y).toBeGreaterThanOrEqual(plot.top + 12);
    expect(box.y).toBeLessThanOrEqual(plot.top + plot.height - 12);
  }

  const dx = Math.abs(placed[0].x - placed[1].x);
  const dy = Math.abs(placed[0].y - placed[1].y);

  expect(Math.hypot(dx, dy)).toBeGreaterThan(24);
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

test("buildTicks and scale/vector diagrams terminate safely on ULP-stalled or non-finite ranges", () => {
  const ulpTicks = buildTicks(1e16, 1e16 + 2, 7);

  expect(ulpTicks.length).toBeGreaterThan(0);
  expect(ulpTicks.length).toBeLessThanOrEqual(64);
  expect(ulpTicks).toContain(1e16);

  expect(buildTicks(-1e308, 1e308, 7)).toEqual([-1e308]);
  expect(buildTicks(Number.NaN, 10, 7)).toEqual([]);
  expect(buildTicks(5, 5, 7)).toEqual([5]);

  const scaleHtml = renderDiagram({
    layout: "scale",
    min: 1e16,
    max: 1e16 + 2,
    stops: [{ at: 1e16 + 1, label: "Marco" }],
  });
  const vectorsHtml = renderDiagram({
    layout: "vectors",
    xRange: [1e16, 1e16 + 2],
    yRange: [0, 2],
    vectors: [{ from: [1e16, 0], to: [1e16 + 2, 1], label: "v" }],
  });

  expect(scaleHtml).toContain("Marco");
  expect(scaleHtml).not.toContain("NaN");
  expect(vectorsHtml).toContain("diagram-vectors");
  expect(vectorsHtml).not.toContain("NaN");
});

test("renders flow DAG safely with prototype-named step IDs and duplicate edges", () => {
  const errors: string[] = [];
  const originalError = console.error;

  console.error = (...args: unknown[]) => {
    errors.push(args.map(String).join(" "));
  };

  let html = "";

  try {
    html = renderDiagram({
      layout: "flow",
      steps: [
        { id: "toString", label: "Origem" },
        { id: "__proto__", label: "Destino" },
        { id: "extra", label: "Saída" },
      ],
      edges: [
        { from: "toString", to: "__proto__", label: "via A" },
        { from: "toString", to: "__proto__", label: "via B", dashed: true },
        { from: "__proto__", to: "extra" },
      ],
    });
  } finally {
    console.error = originalError;
  }

  expect(html).toContain("diagram-dag");
  expect(html).toContain("Origem");
  expect(html).toContain("Destino");
  expect(html).toContain("via A");
  expect(html).toContain("via B");
  expect(html).not.toContain("NaN");
  expect(errors.filter((msg) => msg.includes("same key"))).toHaveLength(0);
});

test("staggers crowded long-label scale stops into dynamic tiers without pill overlap", () => {
  const stops = [
    { id: "s1", at: 2.9, label: "Início (2,9)", tone: "danger" as const },
    {
      id: "s2",
      at: 3.75,
      label: "Alaranjado de metila (3,1–4,4)",
      tone: "warning" as const,
    },
    { id: "s3", at: 4.75, label: "pH = pKa (4,75)", tone: "accent" as const },
    {
      id: "s4",
      at: 6.8,
      label: "Azul de bromotimol (6,0–7,6)",
      tone: "success" as const,
    },
    { id: "s5", at: 8.75, label: "Equivalência (8,75)", tone: "area" as const },
  ];
  const layout = placeScaleStops(stops, 0, 14, 40, 480, 560);

  expect(layout.tierCount).toBeGreaterThanOrEqual(4);
  expect(layout.height).toBeGreaterThan(224);
  expect(layout.trackY).toBeGreaterThan(148);

  for (let i = 0; i < layout.stops.length; i += 1) {
    for (let j = i + 1; j < layout.stops.length; j += 1) {
      const a = layout.stops[i];
      const b = layout.stops[j];
      const aLeft = a.pillX - a.pillWidth / 2;
      const aRight = a.pillX + a.pillWidth / 2;
      const bLeft = b.pillX - b.pillWidth / 2;
      const bRight = b.pillX + b.pillWidth / 2;
      const overlapX = Math.min(aRight, bRight) - Math.max(aLeft, bLeft);
      const overlapY =
        Math.min(a.pillY + 13, b.pillY + 13) - Math.max(a.pillY - 13, b.pillY - 13);

      expect(overlapX > 0 && overlapY > 0).toBe(false);
    }
  }

  const html = renderDiagram({
    layout: "scale",
    title: "Titulação ácido fraco × base forte",
    min: 0,
    max: 14,
    unit: "pH",
    stops,
  });

  expect(html).toContain(`viewBox="0 0 560 ${layout.height}"`);
  expect(html).toContain(`aspect-ratio:560 / ${layout.height}`);
  expect(html).toContain("Alaranjado de metila (3,1–4,4)");
  expect(html).toContain("Equivalência (8,75)");
});

test("expands DAG overlay height and bottom padding to clear back-edge pills", () => {
  const positions = new Map([
    ["hipotalamo", { col: 0, row: 0, count: 1 }],
    ["hipofise", { col: 1, row: 0, count: 1 }],
    ["tireoide", { col: 2, row: 0, count: 1 }],
  ]);
  const boxes = {
    hipotalamo: { x: 104, y: 33, width: 180, height: 66 },
    hipofise: { x: 343, y: 33, width: 180, height: 66 },
    tireoide: { x: 582, y: 33, width: 180, height: 66 },
  };
  const geometry = computeDagGeometry(
    [
      {
        key: "hipotalamo->hipofise-0",
        edge: { from: "hipotalamo", to: "hipofise", label: "TRH" },
      },
      {
        key: "hipofise->tireoide-0",
        edge: { from: "hipofise", to: "tireoide", label: "TSH" },
      },
      {
        key: "tireoide->hipotalamo-0",
        edge: {
          from: "tireoide",
          to: "hipotalamo",
          label: "T3/T4 altos: freiam TRH/TSH",
          dashed: true,
        },
      },
    ],
    positions,
    (id) => boxes[id as keyof typeof boxes],
    686,
    66,
  );
  const feedback = geometry.edges[2];

  expect(geometry.extraBottom).toBeGreaterThan(30);
  expect(geometry.height).toBeGreaterThan(100);
  expect(feedback.pillY + 10).toBeLessThanOrEqual(geometry.height - 10);

  const html = renderDiagram({
    layout: "flow",
    title: "Eixo hipotálamo-hipófise-tireoide",
    steps: [
      { id: "hipotalamo", label: "Hipotálamo", sublabel: "TRH" },
      { id: "hipofise", label: "Hipófise", sublabel: "TSH" },
      { id: "tireoide", label: "Tireoide", sublabel: "T3 e T4" },
    ],
    edges: [
      { from: "hipotalamo", to: "hipofise", label: "estimula" },
      { from: "hipofise", to: "tireoide", label: "estimula" },
      {
        from: "tireoide",
        to: "hipotalamo",
        label: "T3/T4 altos: freiam TRH/TSH",
        dashed: true,
      },
    ],
  });
  const viewBox = /class="diagram-dag-svg" viewBox="0 0 ([0-9.]+) ([0-9.]+)"/.exec(
    html,
  );
  const pillRects = [
    ...html.matchAll(
      /<g class="diagram-svg-pill"><rect x="([0-9.]+)" y="([0-9.]+)" width="([0-9.]+)" height="([0-9.]+)"/g,
    ),
  ];

  expect(viewBox).not.toBeNull();
  expect(html).toContain("padding-bottom:");
  expect(pillRects.length).toBeGreaterThanOrEqual(3);

  const svgHeight = Number(viewBox?.[2] ?? 0);

  for (const match of pillRects) {
    const pillBottom = Number(match[2]) + Number(match[4]);

    expect(pillBottom).toBeLessThanOrEqual(svgHeight - 8);
  }
});
