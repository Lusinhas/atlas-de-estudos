import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Chart, compile } from "~/ui/visuals/chart";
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
