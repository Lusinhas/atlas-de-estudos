import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Chart, compile } from "~/ui/visuals/chart";
import { placeChartMarkers } from "~/ui/visuals/chart/chart";
import { Controls } from "~/ui/visuals/chart/controls";
import {
  computeChart,
  initialVars,
  parseChart,
  readVar,
  withVar,
} from "~/ui/visuals/chart/layout";

test("compiles arithmetic, precedence, powers, and dynamic parameters", () => {
  const quadratic = compile("2*x^2 - 3*x + 1");
  const negatedPower = compile("-x^2");
  const groupedPower = compile("(-x)^2");
  const rightAssoc = compile("2^3^2");
  const parametric = compile("a*x^2 + b*x + c");
  const precedence = compile("2 + 3 * 4 - 2^-2");

  expect(quadratic).not.toBeNull();
  expect(quadratic?.({ x: 0 })).toBe(1);
  expect(quadratic?.({ x: 2 })).toBe(3);
  expect(negatedPower?.({ x: 3 })).toBe(-9);
  expect(negatedPower?.({ x: -3 })).toBe(-9);
  expect(groupedPower?.({ x: 3 })).toBe(9);
  expect(rightAssoc?.({})).toBe(512);
  expect(parametric?.({ a: 2, b: -1, c: 5, x: 3 })).toBe(20);
  expect(precedence?.({})).toBe(13.75);
});

test("supports math functions, constants, scientific notation, and implicit multiplication", () => {
  expect(compile("sin(pi/2)")?.({})).toBeCloseTo(1, 10);
  expect(compile("sen(pi/2)")?.({})).toBeCloseTo(1, 10);
  expect(compile("cos(pi)")?.({})).toBeCloseTo(-1, 10);
  expect(compile("tan(0)")?.({})).toBeCloseTo(0, 10);
  expect(compile("ln(e)")?.({})).toBeCloseTo(1, 10);
  expect(compile("log(100)")?.({})).toBeCloseTo(2, 10);
  expect(compile("sqrt(9)")?.({})).toBe(3);
  expect(compile("abs(-7)")?.({})).toBe(7);
  expect(compile("exp(0)")?.({})).toBe(1);
  expect(compile("1e-3")?.({})).toBeCloseTo(0.001, 10);
  expect(compile("2x + 3(x+1)")?.({ x: 4 })).toBe(23);
  expect(compile("(x+1)(x-1)")?.({ x: 3 })).toBe(8);
  expect(compile("2sin(x)")?.({ x: Math.PI / 2 })).toBeCloseTo(2, 10);
  expect(compile("2pi")?.({})).toBeCloseTo(2 * Math.PI, 10);
  expect(compile("2e")?.({})).toBeCloseTo(2 * Math.E, 10);
});

test("returns NaN for undefined points and null without throwing on invalid input", () => {
  expect(Number.isNaN(compile("1/x")?.({ x: 0 }))).toBe(true);
  expect(Number.isNaN(compile("1/0")?.({}))).toBe(true);
  expect(Number.isNaN(compile("sqrt(-1)")?.({}))).toBe(true);
  expect(Number.isNaN(compile("ln(0)")?.({}))).toBe(true);
  expect(Number.isNaN(compile("x + a")?.({ x: 1 }))).toBe(true);

  const deepParens = `${"(".repeat(80)}x${")".repeat(80)}`;
  const invalid = [
    "constructor",
    "constructor(1)",
    "__proto__",
    "alert(1)",
    "1 +",
    "2 * * 3",
    "1.2.3",
    "(x + 1",
    "sin",
    deepParens,
    "",
    "   ",
  ];

  for (const source of invalid) {
    expect(() => compile(source)).not.toThrow();
    expect(compile(source)).toBeNull();
  }
});

test("splits vertical asymptotes into disconnected subpaths without flattening scale", () => {
  const spec = parseChart({
    title: "Hipérbole",
    xRange: [-5, 5],
    series: [{ label: "1/x", expression: "1/x" }],
  });
  const layout = computeChart(spec, {});
  const path = layout.series[0]?.linePath ?? "";
  const subpaths = path.match(/M/g) ?? [];

  expect(subpaths.length).toBeGreaterThanOrEqual(2);
  expect(layout.yDomain[0]).toBeGreaterThan(-15);
  expect(layout.yDomain[1]).toBeLessThan(15);

  const tangent = parseChart({
    xRange: [-3, 3],
    series: [{ label: "tan", expression: "tan(x)" }],
  });
  const tangentLayout = computeChart(tangent, {});
  const tangentPaths = tangentLayout.series[0]?.linePath.match(/M/g) ?? [];

  expect(tangentPaths.length).toBeGreaterThanOrEqual(3);

  const offGrid = parseChart({
    xRange: [-5, 5],
    series: [{ label: "Deslocada", expression: "1/(x - 0.013)" }],
  });
  const offLayout = computeChart(offGrid, {});
  const offSubpaths = offLayout.series[0]?.linePath.match(/M/g) ?? [];

  expect(offSubpaths.length).toBeGreaterThanOrEqual(2);

  const markup = renderToStaticMarkup(
    createElement(Chart, {
      item: {
        title: "Hipérbole",
        xRange: [-5, 5],
        series: [{ label: "f(x) = 1/x", expression: "1/x" }],
      },
    }),
  );

  expect(markup).toContain("Hipérbole");
  expect(markup).toMatch(/d="M[^"]*M/);
});

test("renders function chart with sliders, markers, guides, and axis labels", () => {
  const markup = renderToStaticMarkup(
    createElement(Chart, {
      caption: "Função quadrática parametrizada.",
      item: {
        title: "Parábola interativa",
        alt: "Gráfico da parábola",
        xLabel: "Tempo (s)",
        yLabel: "Altura (m)",
        xRange: [-4, 4],
        controls: [
          {
            name: "a",
            label: "Abertura",
            min: -3,
            max: 3,
            step: 0.5,
            value: 1,
            unit: "m/s²",
          },
          { name: "c", label: "Altura inicial", min: -2, max: 4, value: 0 },
        ],
        series: [
          { label: "h(t)", expression: "a*x^2 + c", color: "accent", area: true },
        ],
        markers: [{ x: 0, y: 0, label: "Vértice", color: "success" }],
        guides: [
          { axis: "y", value: 4, label: "Limite", dashed: true },
          { axis: "x", value: 0, label: "Origem", dashed: false },
        ],
      },
    }),
  );

  expect(markup).toContain("Parábola interativa");
  expect(markup).toContain('viewBox="0 0 640 340"');
  expect(markup).toContain('class="visual-slider"');
  expect(markup).toContain("Abertura");
  expect(markup).toContain("m/s²");
  expect(markup).toContain("Tempo (s)");
  expect(markup).toContain("Altura (m)");
  expect(markup).toContain("Vértice");
  expect(markup).toContain("Limite");
  expect(markup).toContain("Origem");
  expect(markup).toContain("var(--visual-accent-soft)");
  expect(markup).toContain("Função quadrática parametrizada.");
});

test("renders bar chart with positive and negative values and discrete line chart", () => {
  const barsMarkup = renderToStaticMarkup(
    createElement(Chart, {
      item: {
        title: "Saldo mensal",
        bars: [
          { label: "Jan", value: 120, color: "success", note: "Superávit" },
          { label: "Fev", value: -45, color: "danger", note: "Déficit" },
          { label: "Mar", value: 0 },
        ],
      },
    }),
  );

  expect(barsMarkup).toContain("Saldo mensal");
  expect(barsMarkup).toContain('class="chart-bar"');
  expect(barsMarkup).toContain('class="chart-hit"');
  expect(barsMarkup).toContain('aria-pressed="false"');
  expect(barsMarkup).toContain("Jan");
  expect(barsMarkup).toContain("Fev");
  expect(barsMarkup).toContain("var(--visual-success)");
  expect(barsMarkup).toContain("var(--visual-danger)");

  const negativeOnly = computeChart(
    parseChart({
      bars: [
        { label: "A", value: -10 },
        { label: "B", value: -30 },
      ],
    }),
    {},
  );

  expect(negativeOnly.yDomain[1]).toBe(0);

  const lineMarkup = renderToStaticMarkup(
    createElement(Chart, {
      item: {
        title: "Série discreta",
        grid: false,
        series: [
          {
            label: "Medições",
            tone: "area",
            dashed: true,
            points: [
              [0, 2],
              [1, 5],
              [2, 3],
            ],
          },
        ],
      },
    }),
  );

  expect(lineMarkup).toContain("Série discreta");
  expect(lineMarkup).not.toContain('class="chart-grid"');
  expect(lineMarkup).toContain("var(--visual-area)");
  expect(lineMarkup).toContain('stroke-dasharray="6 4"');
  expect(lineMarkup).toContain("<circle");
});

test("renders hollow markers, scatter series without paths, and shaded regions", () => {
  const hollowMarkup = renderToStaticMarkup(
    createElement(Chart, {
      item: {
        title: "Buraco de domínio",
        xRange: [0, 6],
        yRange: [0, 10],
        series: [{ label: "f(x)", expression: "(x^2 - 9)/(x - 3)", color: "accent" }],
        markers: [
          { x: 3, y: 6, label: "Descontinuidade", color: "danger", hollow: true },
          { x: 1, y: 4, label: "Ponto regular", color: "success" },
        ],
      },
    }),
  );

  expect(hollowMarkup).toContain("Descontinuidade");
  expect(hollowMarkup).toContain('data-hollow="true"');
  expect(hollowMarkup).toContain(
    'fill="var(--surface)" stroke="var(--visual-danger)" stroke-width="2.5"',
  );
  expect(hollowMarkup).toContain(
    'fill="var(--visual-success)" stroke="var(--surface)" stroke-width="2.5"',
  );

  const manyPoints: Array<[number, number]> = Array.from({ length: 30 }, (_, index) => [
    index,
    (index * 7) % 11,
  ]);
  const scatterSpec = parseChart({
    title: "Dispersão experimental",
    series: [
      {
        label: "Amostras",
        color: "area",
        scatter: true,
        points: manyPoints,
      },
    ],
  });
  const scatterLayout = computeChart(scatterSpec, {});

  expect(scatterLayout.series[0]?.scatter).toBe(true);
  expect(scatterLayout.series[0]?.linePath).toBe("");
  expect(scatterLayout.series[0]?.samples.length).toBe(30);

  const scatterMarkup = renderToStaticMarkup(
    createElement(Chart, {
      item: {
        title: "Dispersão experimental",
        series: [
          {
            label: "Amostras",
            color: "area",
            scatter: true,
            points: [
              [1, 2],
              [2, 5],
              [3, 4],
              [4, 8],
            ],
          },
        ],
      },
    }),
  );

  expect(scatterMarkup).toContain('class="chart-scatter-point"');
  expect(scatterMarkup).not.toContain("<path");

  const shadedMarkup = renderToStaticMarkup(
    createElement(Chart, {
      item: {
        title: "Deslocamento sob v × t",
        xLabel: "t (s)",
        yLabel: "v (m/s)",
        xRange: [0, 8],
        yRange: [0, 12],
        series: [
          {
            label: "v(t)",
            color: "accent",
            points: [
              [0, 0],
              [2, 10],
              [6, 10],
              [8, 0],
            ],
          },
          {
            label: "Referência",
            expression: "x/2 + 2",
            color: "warning",
          },
        ],
        shaded: [
          { from: 1, to: 5, series: 0, label: "Δs = 37,5 m", color: "success" },
          { from: 2, to: 6, series: 1, label: "Integral" },
        ],
      },
    }),
  );

  expect(shadedMarkup).toContain('class="chart-shaded"');
  expect(shadedMarkup).toContain('fill="var(--visual-success-soft)"');
  expect(shadedMarkup).toContain('fill="var(--visual-warning-soft)"');
  expect(shadedMarkup).toContain('class="chart-shaded-edge"');
  expect(shadedMarkup).toContain('stroke-dasharray="4 3"');
  expect(shadedMarkup).toContain("Δs = 37,5 m");
  expect(shadedMarkup).toContain("Integral");
});

test("renders friendly empty state when chart has no valid series or bars", () => {
  const markup = renderToStaticMarkup(
    createElement(Chart, {
      item: {
        title: "Gráfico vazio",
        series: [{ label: "Quebrada", expression: "1 +" }],
      },
    }),
  );

  expect(markup).toContain("Gráfico vazio");
  expect(markup).toContain("Nenhum dado disponível para exibir o gráfico.");
  expect(markup).not.toContain("<svg");
});

test("rejects deeply nested power chains beyond the recursion depth limit", () => {
  const deepPowers = `${"2^".repeat(999)}2`;
  const overLimit = `${"2^".repeat(65)}2`;
  const mixedNesting = `${"(".repeat(40)}${"2^".repeat(30)}2${")".repeat(40)}`;

  for (const source of [deepPowers, overLimit, mixedNesting]) {
    expect(() => compile(source)).not.toThrow();
    expect(compile(source)).toBeNull();
  }

  expect(compile("2^3^2")?.({})).toBe(512);
});

test("guards vars and controls against Object.prototype keys", () => {
  expect(Number.isNaN(compile("toString")?.({}))).toBe(true);
  expect(compile("toString + 1")?.({ toString: 4 })).toBe(5);
  expect(readVar({}, "toString", 3)).toBe(3);

  const spec = parseChart({
    series: [{ label: "Reta", expression: "toString*x" }],
    controls: [
      { name: "__proto__", label: "Proto", min: 0, max: 10, value: 2 },
      { name: "constructor", label: "Ctor", min: 0, max: 10, value: 2 },
      { name: "prototype", label: "Type", min: 0, max: 10, value: 2 },
      { name: "toString", label: "Escala", min: 0, max: 10, step: 1, value: 3 },
    ],
  });

  expect(spec.controls.map((control) => control.name)).toEqual(["toString"]);

  const vars = initialVars(spec.controls);
  const updated = withVar(vars, "__proto__", 9);

  expect(Object.getPrototypeOf(vars)).toBeNull();
  expect(Object.getPrototypeOf(updated)).toBeNull();
  expect(Object.hasOwn(updated, "__proto__")).toBe(false);
  expect(Object.getOwnPropertyDescriptor(updated, "toString")?.value).toBe(3);
  expect(readVar(updated, "toString", 0)).toBe(3);

  const controlsMarkup = renderToStaticMarkup(
    createElement(Controls, {
      controls: spec.controls,
      values: {},
      onChange: () => {},
    }),
  );

  expect(controlsMarkup).toContain('value="3"');
  expect(controlsMarkup).toContain("<output>3</output>");
  expect(controlsMarkup).not.toContain("function");

  const chartMarkup = renderToStaticMarkup(
    createElement(Chart, {
      item: {
        title: "Variável protegida",
        controls: [{ name: "toString", label: "Fator", min: 0, max: 5, value: 2 }],
        series: [{ label: "f(x)", expression: "toString * x" }],
      },
    }),
  );

  expect(chartMarkup).toContain("Variável protegida");
  expect(chartMarkup).toContain("<output>2</output>");
  expect(chartMarkup).not.toContain("Restaurar");
});

test("deduplicates repeated control names while keeping the first valid control", () => {
  const spec = parseChart({
    series: [{ label: "f(x)", expression: "a*x + b" }],
    controls: [
      { name: "a", label: "Primeiro A", min: 0, max: 10, value: 2 },
      { name: "a", label: "Duplicado A", min: 0, max: 20, value: 8 },
      { name: "b", label: "Inválido B", min: 10, max: 5, value: 6 },
      { name: "b", label: "Válido B", min: -5, max: 5, value: 1 },
      { name: "b", label: "Duplicado B", min: -2, max: 2, value: 0 },
    ],
  });

  expect(spec.controls).toHaveLength(2);
  expect(spec.controls[0]?.name).toBe("a");
  expect(spec.controls[0]?.label).toBe("Primeiro A");
  expect(spec.controls[0]?.value).toBe(2);
  expect(spec.controls[1]?.name).toBe("b");
  expect(spec.controls[1]?.label).toBe("Válido B");
  expect(spec.controls[1]?.value).toBe(1);
});

test("clips out-of-range bars inside the plot clipPath without clipping bar labels", () => {
  const markup = renderToStaticMarkup(
    createElement(Chart, {
      item: {
        title: "Barras recortadas",
        yRange: [0, 100],
        bars: [
          { label: "Alto", value: 250, color: "accent" },
          { label: "Negativo", value: -50, color: "danger" },
        ],
      },
    }),
  );
  const clipMatch = /<clipPath id="([^"]+)">/.exec(markup);

  expect(clipMatch).not.toBeNull();

  const clipId = clipMatch?.[1] ?? "";
  const clippedMatch = new RegExp(
    `<g clip-path="url\\(#${clipId}\\)">(.*?)<\\/g>`,
  ).exec(markup);

  expect(clippedMatch).not.toBeNull();
  expect(clippedMatch?.[1]).toMatch(
    /^(?:<rect[^>]*class="chart-bar"[^>]*><\/rect>){2}$/,
  );
  expect(clippedMatch?.[1]).not.toContain("Alto");
  expect(clippedMatch?.[1]).not.toContain("Negativo");
  expect(markup).toContain(">Alto</text>");
  expect(markup).toContain(">Negativo</text>");
});

test("clamps marker pills inside plot bounds and avoids guide and sibling collisions", () => {
  const item = {
    title: "Curva com marcadores extremos",
    xLabel: "Tempo (s)",
    yLabel: "Concentração (mol/L)",
    xRange: [0, 10],
    yRange: [0, 10],
    series: [{ label: "c(t)", expression: "x", color: "accent" }],
    guides: [
      { axis: "y", value: 9, label: "Limite superior", dashed: true },
      { axis: "x", value: 0.2, label: "Início", dashed: true },
    ],
    markers: [
      { x: 0, y: 5, label: "Valor inicial (0, 5)", color: "accent" },
      { x: 0, y: 10, label: "Topo esquerdo", color: "danger" },
      { x: 9.5, y: 9, label: "Saturação", color: "warning" },
      { x: 5, y: 5, label: "Ponto A", color: "success" },
      { x: 5.1, y: 5.1, label: "Ponto B", color: "area" },
    ],
  };
  const layout = computeChart(parseChart(item), {});
  const placements = placeChartMarkers(layout);

  expect(placements).toHaveLength(5);

  for (const pill of placements) {
    expect(pill.x).toBeGreaterThanOrEqual(layout.box.left + 6);
    expect(pill.x + pill.width).toBeLessThanOrEqual(layout.box.right - 6);
    expect(pill.y).toBeGreaterThanOrEqual(layout.box.top + 4);
    expect(pill.y + pill.height).toBeLessThanOrEqual(layout.box.bottom - 4);
  }

  for (let i = 0; i < placements.length; i += 1) {
    for (let j = i + 1; j < placements.length; j += 1) {
      const a = placements[i];
      const b = placements[j];
      const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);

      expect(overlapX > 0 && overlapY > 0).toBe(false);
    }
  }

  const markup = renderToStaticMarkup(createElement(Chart, { item }));
  const markerGroups = [...markup.matchAll(/<g class="chart-marker"[^>]*>(.*?)<\/g>/g)];

  expect(markerGroups).toHaveLength(5);

  for (const [, inner] of markerGroups) {
    const rectMatch =
      /<rect x="([0-9.]+)" y="([0-9.]+)" width="([0-9.]+)" height="([0-9.]+)"[^>]*class="chart-marker-box"/.exec(
        inner,
      );
    const textMatch =
      /<text x="([0-9.]+)" y="([0-9.]+)"[^>]*class="chart-marker-label"/.exec(inner);

    expect(rectMatch).not.toBeNull();
    expect(textMatch).not.toBeNull();

    const rx = Number(rectMatch?.[1] ?? 0);
    const ry = Number(rectMatch?.[2] ?? 0);
    const rw = Number(rectMatch?.[3] ?? 0);
    const rh = Number(rectMatch?.[4] ?? 0);
    const tx = Number(textMatch?.[1] ?? 0);
    const ty = Number(textMatch?.[2] ?? 0);

    expect(rx).toBeGreaterThanOrEqual(layout.box.left + 6);
    expect(tx).toBeCloseTo(rx + rw / 2, 2);
    expect(ty).toBeCloseTo(ry + rh / 2, 2);
  }

  const guideMatch =
    /<text x="([0-9.]+)" y="([0-9.]+)" text-anchor="end" class="chart-guide-label">Limite superior<\/text>/.exec(
      markup,
    );

  expect(guideMatch).not.toBeNull();

  const guideRight = Number(guideMatch?.[1] ?? 0);
  const guideY = Number(guideMatch?.[2] ?? 0);
  const guideBox = { x: guideRight - 105, y: guideY - 11, width: 105, height: 14 };
  const saturationPill = placements[2];
  const guideOverlapX =
    Math.min(saturationPill.x + saturationPill.width, guideBox.x + guideBox.width) -
    Math.max(saturationPill.x, guideBox.x);
  const guideOverlapY =
    Math.min(saturationPill.y + saturationPill.height, guideBox.y + guideBox.height) -
    Math.max(saturationPill.y, guideBox.y);

  expect(guideOverlapX > 0 && guideOverlapY > 0).toBe(false);
});

test("wraps wide bar labels across two lines when bars are densely packed", () => {
  const markup = renderToStaticMarkup(
    createElement(Chart, {
      item: {
        kind: "bar",
        bars: [
          { label: "Descida libera (ρgΔz)", value: 18, tone: "accent" },
          { label: "Acelerar gasta (½ρΔv²)", value: 13.5, tone: "warning" },
          { label: "Sobra ideal (+Δp)", value: 4.5, tone: "success" },
          { label: "Ganho real medido", value: 1.5, tone: "ink" },
          { label: "Perda por atrito (Δe)", value: 3, tone: "danger" },
        ],
      },
    }),
  );

  expect(markup).toContain("<tspan");
  expect(markup).toContain("Descida libera");
  expect(markup).toContain("(ρgΔz)");
  expect(markup).toContain("Acelerar gasta");
  expect(markup).toContain("(½ρΔv²)");
});
