import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  angleGeometry,
  arcPath,
  Canvas,
  curveGeometry,
  elementBounds,
  parseCanvas,
  rulerFrame,
  rulerTicks,
  wavePath,
} from "~/ui/visuals/canvas";

function renderCanvas(item: unknown, caption?: string) {
  return renderToStaticMarkup(createElement(Canvas, { item, caption }));
}

test("parseCanvas normalizes dimensions, grid, panels, steps and all element types", () => {
  const spec = parseCanvas({
    title: "Esquema geral",
    alt: "Descrição acessível",
    caption: "Legenda padrão",
    width: 2400,
    height: 80,
    grid: true,
    panels: [
      { title: "Região A", x: 10, y: 10, width: 200, height: 120, tone: "accent" },
      { title: "Inválido", x: 0, y: 0, width: -10, height: 50 },
    ],
    steps: [
      { label: "Base", note: "Montagem inicial." },
      { label: "Raios", layers: ["optica", ""] },
      { label: "   " },
    ],
    elements: [
      { id: "dup", type: "rect", x: 10, y: 20, width: 80, height: 40, fill: "hatch" },
      { id: "dup", type: "circle", cx: 100, cy: 100, r: 25, fill: "soft" },
      { type: "ellipse", cx: 160, cy: 100, rx: 30, ry: 15, fill: "sunken" },
      {
        type: "polygon",
        points: [
          [0, 0],
          [40, 0],
          [20, 30],
        ],
        fill: "solid",
      },
      {
        type: "polygon",
        points: [
          [0, 0],
          [10, 10],
        ],
      },
      { type: "line", from: [0, 0], to: [50, 50], strokeWidth: 3 },
      { type: "arrow", from: [10, 10], to: [90, 10], labelOffset: [0, -10] },
      { type: "doubleArrow", from: [20, 40], to: [120, 40] },
      { type: "arc", cx: 80, cy: 80, r: 30, startDeg: 0, endDeg: 90, fill: "soft" },
      { type: "angle", at: [50, 50], fromDeg: -90, toDeg: 0, right: true },
      { type: "curve", from: [0, 0], control: [20, 40], to: [60, 0], arrow: true },
      { type: "wave", from: [0, 10], to: [100, 10], kind: "spring", cycles: 5 },
      {
        type: "ruler",
        from: [20, 100],
        to: [220, 100],
        min: 0,
        max: 10,
        step: 1,
        minor: 10,
        unit: "cm",
      },
      { type: "point", at: [30, 30], hollow: true, align: "right" },
      { type: "eye", at: [70, 20], lookAt: [70, 90], label: "Observador" },
      {
        type: "text",
        at: [40, 40],
        text: "A",
        size: "lg",
        weight: "bold",
        badge: true,
      },
      { type: "unknown", x: 0 },
      { type: "ruler", from: [0, 0], to: [100, 0], min: 10, max: 5, step: 1 },
    ],
  });

  expect(spec.width).toBe(1200);
  expect(spec.height).toBe(140);
  expect(spec.grid).toBe(40);
  expect(spec.panels).toHaveLength(1);
  expect(spec.steps).toHaveLength(2);
  expect(spec.steps[0].layers).toEqual([]);
  expect(spec.steps[1].layers).toEqual(["optica"]);
  expect(spec.elements).toHaveLength(15);
  expect(spec.elements[0].id).toBe("dup");
  expect(spec.elements[1].id).toBe("dup-2");

  const eye = spec.elements[13];

  expect(eye.type).toBe("eye");
  if (eye.type === "eye") {
    expect(eye.size).toBe(13);
    expect(eye.align).toBe("left");
    expect(eye.tone).toBe("ink");
    expect(eye.lookAt).toEqual([70, 90]);
  }
});

test("wavePath generates smooth sine wave and rounded spring coils", () => {
  const sine = wavePath([0, 100], [200, 100], 15, 2, "sine");

  expect(sine.startsWith("M 0 100 ")).toBe(true);
  expect(sine).toContain("L 200 100");
  expect(sine.split(" L ").length).toBeGreaterThan(40);

  const spring = wavePath([20, 80], [220, 80], 14, 5, "spring");

  expect(spring.startsWith("M 20 80 L 36 80 ")).toBe(true);
  expect(spring.endsWith("L 204 80 L 220 80")).toBe(true);
  expect(spring).toContain(" Q ");

  const diagonal = wavePath([0, 0], [100, 100], 10, 3, "spring");

  expect(diagonal.startsWith("M 0 0 ")).toBe(true);
  expect(diagonal.endsWith("L 100 100")).toBe(true);
  expect(wavePath([10, 10], [10, 10])).toBe("");
});

test("arcPath builds open arcs, closed sectors, reflex arcs and full circles", () => {
  const open = arcPath(100, 100, 40, 0, 90, false);

  expect(open).toBe("M 140 100 A 40 40 0 0 1 100 140");

  const sector = arcPath(100, 100, 40, 0, 90, true);

  expect(sector).toBe("M 100 100 L 140 100 A 40 40 0 0 1 100 140 Z");

  const reflex = arcPath(0, 0, 50, 0, 270, false);

  expect(reflex).toContain("A 50 50 0 1 1");

  const full = arcPath(50, 50, 20, 0, 360, false);

  expect(full).toContain("Z");
  expect(arcPath(0, 0, 0, 0, 90)).toBe("");
});

test("angleGeometry computes right-angle square and acute arc with bisector labels", () => {
  const rightAngle = angleGeometry([100, 200], -90, 0, 18, true);

  expect(rightAngle.right).toBe(true);
  expect(rightAngle.strokePath).toBe("M 100 182 L 118 182 L 118 200");
  expect(rightAngle.fillPath).toBe("M 100 200 L 100 182 L 118 182 L 118 200 Z");
  expect(rightAngle.labelAt[0]).toBeGreaterThan(118);
  expect(rightAngle.labelAt[1]).toBeLessThan(182);

  const acute = angleGeometry([100, 200], -60, 0, 30, false);

  expect(acute.right).toBe(false);
  expect(acute.strokePath).toContain("A 30 30 0 0 1 130 200");
  expect(acute.fillPath).toContain("M 100 200 L ");
  expect(acute.labelAt[0]).toBeGreaterThan(130);
  expect(acute.labelAt[1]).toBeLessThan(200);
});

test("rulerTicks and rulerFrame calibrate tick lengths, generous padding and unit alignment", () => {
  const ticks = rulerTicks([40, 200], [440, 200], 0, 2, 0.5, 4, 36);
  const majors = ticks.filter((tick) => tick.kind === "major");
  const halves = ticks.filter((tick) => tick.kind === "half");
  const minors = ticks.filter((tick) => tick.kind === "minor");
  const frame = rulerFrame([40, 200], [440, 200], 36);

  expect(majors.map((tick) => tick.label)).toEqual(["0", "0,5", "1", "1,5", "2"]);
  expect(halves).toHaveLength(4);
  expect(minors).toHaveLength(8);
  expect(majors[0].at).toEqual([40, 200]);
  expect(majors[4].at).toEqual([440, 200]);
  expect(majors[0].tip[1]).toBeCloseTo(213.68, 2);
  expect(halves[0].tip[1]).toBeCloseTo(209.58, 2);
  expect(minors[0].tip[1]).toBeCloseTo(206.16, 2);
  expect(majors[0].labelAt).toEqual([40, 225]);
  expect(frame.pad).toBe(28);
  expect(frame.bodyPoints.startsWith("12,200 468,200")).toBe(true);
  expect(frame.unitAt).toEqual([456, 225]);
  expect(frame.labelAt).toEqual([240, 251]);
  expect(rulerTicks([0, 0], [100, 0], 5, 2, 1)).toEqual([]);
});

test("curveGeometry supports quadratic and cubic Bezier curves", () => {
  const quad = curveGeometry([0, 100], [50, 0], [100, 100]);

  expect(quad.path).toBe("M 0 100 Q 50 0, 100 100");
  expect(quad.midpoint).toEqual([50, 50]);

  const cubic = curveGeometry([0, 100], [20, 0], [100, 100], [80, 0]);

  expect(cubic.path).toBe("M 0 100 C 20 0, 80 0, 100 100");
  expect(cubic.midpoint).toEqual([50, 25]);
});

test("elementBounds enforces minimum hit dimensions and clamps within canvas", () => {
  const spec = parseCanvas({
    width: 400,
    height: 240,
    elements: [
      { id: "p", type: "point", at: [4, 4], r: 4 },
      { id: "r", type: "rect", x: 100, y: 60, width: 120, height: 80 },
      { id: "l", type: "line", from: [50, 120], to: [250, 120] },
      { id: "e", type: "eye", at: [180, 50], size: 13 },
    ],
  });
  const pointBox = elementBounds(spec.elements[0], spec.width, spec.height);
  const rectBox = elementBounds(spec.elements[1], spec.width, spec.height);
  const lineBox = elementBounds(spec.elements[2], spec.width, spec.height);
  const eyeBox = elementBounds(spec.elements[3], spec.width, spec.height);

  expect(pointBox.x).toBe(0);
  expect(pointBox.y).toBe(0);
  expect(pointBox.width).toBeGreaterThanOrEqual(24);
  expect(pointBox.height).toBeGreaterThanOrEqual(24);
  expect(rectBox).toEqual({ x: 100, y: 60, width: 120, height: 80 });
  expect(lineBox.height).toBeGreaterThanOrEqual(24);
  expect(eyeBox).toEqual({ x: 163, y: 33, width: 34, height: 34 });
});

test("renders graduated ruler with parallax steps, layers and interactive notes", () => {
  const html = renderCanvas(
    {
      title: "Erro de paralaxe na régua",
      width: 640,
      height: 300,
      steps: [
        {
          label: "Leitura frontal",
          note: "Olhar perpendicular marca exatamente 3,5 cm.",
          layers: ["frontal"],
        },
        {
          label: "Olhar inclinado",
          note: "O desvio angular desloca a leitura aparente.",
          layers: ["frontal", "paralaxe"],
        },
      ],
      elements: [
        {
          id: "regua",
          type: "ruler",
          from: [60, 210],
          to: [560, 210],
          min: 0,
          max: 5,
          step: 1,
          minor: 10,
          unit: "cm",
        },
        {
          id: "bloco",
          type: "rect",
          x: 60,
          y: 165,
          width: 350,
          height: 45,
          fill: "soft",
          tone: "accent",
          label: "Objeto",
          note: "Comprimento real de 3,5 cm.",
        },
        {
          id: "olho-reto",
          type: "arrow",
          from: [410, 60],
          to: [410, 162],
          tone: "success",
          label: "90°",
          layer: "frontal",
          note: "Linha de visada perpendicular à escala.",
        },
        {
          id: "marca-real",
          type: "point",
          at: [410, 210],
          tone: "success",
          label: "3,5 cm",
          align: "top",
          layer: "frontal",
        },
        {
          id: "olho-obliquo",
          type: "arrow",
          from: [500, 60],
          to: [390, 206],
          tone: "danger",
          dashed: true,
          label: "Desvio",
          layer: "paralaxe",
        },
      ],
    },
    "Comparação de visadas",
  );

  expect(html).toContain("visual-canvas");
  expect(html).toContain('viewBox="0 0 640 300"');
  expect(html).toContain("Leitura frontal");
  expect(html).toContain("Olhar inclinado");
  expect(html).toContain('aria-pressed="true"');
  expect(html).toContain("canvas-ruler-body");
  expect(html).toContain("canvas-ruler-tick-half");
  expect(html).toContain("cm");
  expect(html).toContain("Objeto");
  expect(html).toContain("3,5 cm");
  expect(html).toContain('class="canvas-hit"');
  expect(html).toContain('aria-label="Objeto: Comprimento real de 3,5 cm."');
  expect(html).toContain("Olhar perpendicular marca exatamente 3,5 cm.");
  expect(html).not.toContain("Desvio");
  expect(html).toContain("Comparação de visadas");
});

test("renders planar geometry with polygon, circle, right angle, arc, curve and grid", () => {
  const html = renderCanvas({
    title: "Triângulo retângulo inscrito",
    grid: 40,
    elements: [
      {
        type: "circle",
        cx: 260,
        cy: 170,
        r: 110,
        tone: "ink",
        dashed: true,
        fill: "none",
      },
      {
        type: "polygon",
        points: [
          [150, 170],
          [370, 170],
          [260, 60],
        ],
        tone: "accent",
        fill: "hatch",
        label: "ΔABC",
        note: "Triângulo retângulo com hipotenusa no diâmetro.",
      },
      {
        type: "angle",
        at: [260, 60],
        fromDeg: 45,
        toDeg: 135,
        r: 16,
        right: true,
        tone: "success",
        label: "90°",
      },
      {
        type: "arc",
        cx: 260,
        cy: 170,
        r: 110,
        startDeg: -180,
        endDeg: 0,
        fill: "soft",
        tone: "area",
        label: "Semicírculo",
      },
      {
        type: "curve",
        from: [420, 220],
        control: [470, 110],
        control2: [530, 110],
        to: [580, 220],
        tone: "warning",
        arrow: true,
        label: "Trajetória",
      },
      {
        type: "text",
        at: [500, 70],
        text: "Teorema de Tales",
        size: "lg",
        weight: "bold",
        badge: true,
        tone: "accent",
      },
    ],
  });

  expect(html).toContain("canvas-grid");
  expect(html).toContain("<pattern");
  expect(html).toContain("-hatch-accent");
  expect(html).toContain("ΔABC");
  expect(html).toContain("90°");
  expect(html).toContain("Semicírculo");
  expect(html).toContain("Trajetória");
  expect(html).toContain("canvas-text-badge");
  expect(html).toContain("Teorema de Tales");
  expect(html).toContain("Selecione um elemento interativo para ler a explicação.");
});

test("renders physics scene with spring, sine wave, doubleArrow and panels", () => {
  const html = renderCanvas({
    title: "Oscilador massa-mola e onda",
    panels: [
      { title: "Mola helicoidal", x: 16, y: 16, width: 290, height: 300 },
      {
        title: "Onda estacionária",
        x: 324,
        y: 16,
        width: 300,
        height: 300,
        tone: "area",
      },
    ],
    elements: [
      {
        type: "rect",
        x: 32,
        y: 90,
        width: 14,
        height: 110,
        fill: "hatch",
        tone: "ink",
      },
      {
        type: "wave",
        from: [46, 145],
        to: [210, 145],
        amplitude: 16,
        cycles: 6,
        kind: "spring",
        tone: "accent",
        label: "k",
      },
      {
        type: "rect",
        x: 210,
        y: 115,
        width: 64,
        height: 60,
        rx: 4,
        fill: "soft",
        tone: "accent",
        label: "m",
      },
      {
        type: "doubleArrow",
        from: [46, 220],
        to: [210, 220],
        tone: "ink",
        label: "Δx",
      },
      {
        type: "wave",
        from: [348, 165],
        to: [600, 165],
        amplitude: 34,
        cycles: 2,
        kind: "sine",
        tone: "area",
        label: "λ",
      },
    ],
  });

  expect(html).toContain("canvas-panels");
  expect(html).toContain("Mola helicoidal");
  expect(html).toContain("Onda estacionária");
  expect(html).toContain("canvas-wave");
  expect(html).toContain("marker-start");
  expect(html).toContain("marker-end");
  expect(html).toContain("Δx");
  expect(html).toContain("λ");
  expect(html).not.toContain("visual-note");
});

test("renders schematic eye observer, rounded ruler finish and editorial width cap", () => {
  const html = renderCanvas({
    title: "Observador e escala técnica",
    width: 600,
    height: 260,
    elements: [
      {
        id: "regua",
        type: "ruler",
        from: [80, 180],
        to: [520, 180],
        min: 3,
        max: 9,
        step: 1,
        minor: 10,
        unit: "cm",
        label: "Escala milimetrada",
        tone: "warning",
      },
      {
        id: "obs",
        type: "eye",
        at: [300, 56],
        lookAt: [300, 180],
        tone: "accent",
        label: "Olhar frontal",
        align: "right",
        note: "Posição perpendicular à marcação.",
      },
      {
        id: "parede",
        type: "rect",
        x: 32,
        y: 60,
        width: 18,
        height: 120,
        fill: "hatch",
        tone: "ink",
      },
    ],
  });

  expect(html).toContain("--canvas-max-w:660px");
  expect(html).toContain('markerWidth="8.5"');
  expect(html).toContain('<rect width="8" height="8" fill="var(--sunken)"');
  expect(html).toContain('stroke-width="0.75"');
  expect(html).toContain('stroke-opacity="0.28"');
  expect(html).toContain("canvas-ruler-group");
  expect(html).toContain('<rect class="canvas-ruler-body"');
  expect(html).toContain('rx="5"');
  expect(html).toContain("canvas-ruler-band");
  expect(html).toContain("canvas-ruler-edge");
  expect(html).toContain("canvas-ruler-label");
  expect(html).toContain("Escala milimetrada");
  expect(html).toContain("canvas-eye-lid");
  expect(html).toContain("canvas-eye-iris");
  expect(html).toContain("canvas-eye-pupil");
  expect(html).toContain("canvas-eye-glint");
  expect(html).toContain("canvas-tag-bg");
  expect(html).toContain("canvas-tag-text");
  expect(html).toContain('cy="2.08"');
  expect(html).toContain('cy="2.6"');
  expect(html).toContain("Olhar frontal");

  const wide = renderCanvas({
    width: 900,
    height: 300,
    elements: [{ type: "point", at: [100, 100] }],
  });

  expect(wide).toContain("--canvas-max-w:760px");
});

test("supports stroke:false, opaque soft fills, dot grid, calm ink strokes and tag pills", () => {
  const input = {
    width: 600,
    height: 280,
    grid: 40,
    elements: [
      {
        id: "solo",
        type: "rect",
        x: 20,
        y: 220,
        width: 560,
        height: 24,
        fill: "hatch",
        tone: "ink",
        stroke: false,
      },
      {
        id: "rampa",
        type: "polygon",
        points: [
          [80, 220],
          [380, 220],
          [80, 100],
        ],
        fill: "soft",
        tone: "ink",
      },
      {
        id: "bloco",
        type: "rect",
        x: 170,
        y: 112,
        width: 52,
        height: 36,
        rx: 4,
        fill: "soft",
        tone: "accent",
        label: "m",
      },
      {
        id: "ferrule",
        type: "circle",
        cx: 460,
        cy: 120,
        r: 18,
        fill: "soft",
        tone: "warning",
        stroke: false,
      },
      {
        id: "ponta",
        type: "ellipse",
        cx: 510,
        cy: 120,
        rx: 20,
        ry: 10,
        fill: "soft",
        tone: "danger",
        stroke: false,
      },
      {
        id: "peso",
        type: "arrow",
        from: [196, 130],
        to: [196, 206],
        tone: "danger",
        label: "P = m·g",
      },
      {
        id: "olho",
        type: "eye",
        at: [440, 56],
        lookAt: [440, 180],
        tone: "accent",
        label: "Visada",
        align: "left",
      },
    ],
  };
  const spec = parseCanvas(input);
  const html = renderCanvas(input);

  expect(spec.elements[0].type === "rect" && spec.elements[0].stroke).toBe(false);
  expect(spec.elements[1].type === "polygon" && spec.elements[1].stroke).toBe(true);
  expect(spec.elements[3].type === "circle" && spec.elements[3].stroke).toBe(false);
  expect(spec.elements[4].type === "ellipse" && spec.elements[4].stroke).toBe(false);

  expect(html).toMatch(
    /<g class="canvas-grid"><defs><pattern id="canvas-grid-[^"]+" x="20" y="20" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="1\.05"><\/circle><\/pattern><\/defs><rect x="20" y="20" width="560" height="240" fill="url\(#canvas-grid-[^"]+\)"><\/rect><\/g>/,
  );
  expect(html).not.toContain('<g class="canvas-grid"><line');
  expect(html).toContain('stroke="none"');
  expect(html).toContain('fill="var(--raised)" stroke="var(--control-line)"');
  expect(html).toContain(
    'fill="color-mix(in srgb, var(--visual-accent) 18%, var(--raised))"',
  );
  expect(html).toContain(
    'stroke="color-mix(in srgb, var(--visual-accent) 82%, var(--line-strong))"',
  );
  expect(html).toContain('class="canvas-pill"');
  expect(html).toContain('class="canvas-tag-bg"');
  expect(html).toContain('class="canvas-tag-text"');
  expect(html).toContain("P = m·g");
  expect(html).toContain('text-anchor="middle"');
  expect(html).toContain(
    'fill="color-mix(in srgb, var(--visual-accent) 24%, var(--raised))"',
  );

  const pairHtml = renderToStaticMarkup(
    createElement(
      "div",
      null,
      createElement(Canvas, { item: input }),
      createElement(Canvas, { item: input }),
    ),
  );
  const patternIds = [...pairHtml.matchAll(/<pattern id="(canvas-grid-[^"]+)"/g)].map(
    (match) => match[1],
  );

  expect(patternIds).toHaveLength(2);
  expect(patternIds[0]).not.toBe(patternIds[1]);
});

test("renders empty fallback for missing or invalid canvas inputs", () => {
  const inputs = [null, undefined, {}, { title: "Vazio", elements: [] }];

  for (const input of inputs) {
    const html = renderCanvas(input);

    expect(html).toContain("visual-canvas");
    expect(html).toContain("canvas-empty");
    expect(html).toContain("Nenhum elemento disponível para o desenho técnico.");
  }
});

test("offsets ruler unit label cleanly past wide final major ticks like 100 cm", () => {
  const frame = rulerFrame([60, 210], [560, 210], 34, {
    lastTickLabel: "100",
    lastTickRatio: 1,
    unit: "cm",
  });

  expect(frame.unitAt[0]).toBeGreaterThanOrEqual(588);
  expect(frame.rightPad).toBeGreaterThan(28);
  expect(560 + frame.rightPad).toBeGreaterThan(frame.unitAt[0] + 10);

  const html = renderCanvas({
    title: "Régua de 100 cm",
    width: 640,
    height: 280,
    elements: [
      {
        id: "regua-100",
        type: "ruler",
        from: [60, 180],
        to: [560, 180],
        min: 0,
        max: 100,
        step: 10,
        minor: 5,
        unit: "cm",
      },
    ],
  });
  const tickMatch =
    /<text class="canvas-ruler-num" x="([0-9.]+)"[^>]*>100<\/text>/.exec(html);
  const unitMatch =
    /<text class="canvas-ruler-unit" x="([0-9.]+)"[^>]*>cm<\/text>/.exec(html);
  const bodyMatch =
    /<rect class="canvas-ruler-body" x="(-?[0-9.]+)" y="0" width="([0-9.]+)"/.exec(
      html,
    );

  expect(tickMatch).not.toBeNull();
  expect(unitMatch).not.toBeNull();
  expect(bodyMatch).not.toBeNull();

  const tickX = Number(tickMatch?.[1] ?? 0);
  const unitX = Number(unitMatch?.[1] ?? 0);
  const bodyX = Number(bodyMatch?.[1] ?? 0);
  const bodyW = Number(bodyMatch?.[2] ?? 0);

  expect(tickX).toBe(560);
  expect(unitX - tickX).toBeGreaterThanOrEqual(28);
  expect(60 + bodyX + bodyW).toBeGreaterThan(unitX + 10);
});
