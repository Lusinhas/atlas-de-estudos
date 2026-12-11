import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { span, stride } from "~/ui/scene/geometry";
import type { Model as ModelKey } from "~/ui/scene/presets";
import { assemble, Space } from "~/ui/visuals/space";
import { mountSpace } from "~/ui/visuals/space/engine";
import { projectFallback } from "~/ui/visuals/space/fallback";

function collectPoints(surface: Float32Array, lines: Float32Array) {
  const points: [number, number, number][] = [];

  for (let index = 0; index < surface.length; index += stride) {
    points.push([surface[index], surface[index + 1], surface[index + 2]]);
  }

  for (let index = 0; index < lines.length; index += span) {
    points.push([lines[index], lines[index + 1], lines[index + 2]]);
    points.push([lines[index + 3], lines[index + 4], lines[index + 5]]);
  }

  return points;
}

test("normaliza cubo deslocado e sincroniza os rótulos com a malha", () => {
  const built = assemble({
    type: "model",
    title: "Cubo unitário",
    parts: [{ type: "box", at: [4, -2, 1], size: [2, 2, 2], tone: "paper" }],
    labels: [
      { at: [5, -1, 2], text: "A" },
      { at: [4, -2, 1], text: "O" },
    ],
  });

  expect(built).not.toBeNull();

  if (!built) {
    return;
  }

  const points = collectPoints(built.shape.surface, built.shape.lines);
  const maxRadius = Math.max(...points.map((p) => Math.hypot(p[0], p[1], p[2])));
  const corner = 1 / Math.sqrt(3);

  expect(built.shape.surface.length).toBeGreaterThan(0);
  expect(built.shape.lines.length).toBe(12 * span);
  expect(maxRadius).toBeCloseTo(1, 5);
  expect(built.labels[0].at[0]).toBeCloseTo(corner, 5);
  expect(built.labels[0].at[1]).toBeCloseTo(corner, 5);
  expect(built.labels[0].at[2]).toBeCloseTo(corner, 5);
  expect(built.labels[1].at).toEqual([0, 0, 0]);
});

test("constrói pirâmide, cilindro e cone truncado com projeção coerente", () => {
  const pyramid = assemble({
    type: "model",
    parts: [{ type: "pyramid", sides: 4, radius: 1, height: 2, tone: "wash" }],
    labels: [
      { at: [0, 1, 0], text: "V" },
      { at: [0, -1, 0], text: "B" },
    ],
  });
  const cylinder = assemble({
    type: "model",
    parts: [{ type: "cylinder", radius: 0.6, height: 1.5, sides: 24 }],
  });
  const frustum = assemble({
    type: "model",
    parts: [{ type: "cone", radius: 0.8, topRadius: 0.3, height: 1.2 }],
  });

  expect(pyramid).not.toBeNull();
  expect(cylinder).not.toBeNull();
  expect(frustum).not.toBeNull();

  if (!pyramid || !cylinder || !frustum) {
    return;
  }

  const projected = projectFallback(pyramid, pyramid.view);

  expect(pyramid.shape.surface.length).toBeGreaterThan(0);
  expect(pyramid.shape.lines.length).toBeGreaterThan(0);
  expect(projected[0].visible).toBe(true);
  expect(projected[1].visible).toBe(true);
  expect(projected[0].y).toBeLessThan(projected[1].y);
  expect(cylinder.shape.surface.length).toBeGreaterThan(0);
  expect(cylinder.shape.lines.length).toBeGreaterThan(0);
  expect(frustum.shape.surface.length).toBeGreaterThan(0);
  expect(frustum.shape.lines.length).toBeGreaterThan(0);
});

test("monta molécula tetraédrica com esferas e ligações orientadas", () => {
  const corners: [number, number, number][] = [
    [1, 1, 1],
    [1, -1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
  ];
  const built = assemble({
    type: "model",
    title: "Metano (CH₄)",
    parts: [
      { type: "sphere", at: [0, 0, 0], radius: 0.32, tone: "accent" },
      ...corners.map((at) => ({
        type: "sphere",
        at,
        radius: 0.2,
        tone: "paper",
      })),
      ...corners.map((to) => ({
        type: "bond",
        from: [0, 0, 0],
        to,
        radius: 0.06,
        tone: "wash",
      })),
    ],
    labels: [
      { at: [0, 0, 0], text: "C" },
      { at: corners[0], text: "H" },
    ],
  });

  expect(built).not.toBeNull();

  if (!built) {
    return;
  }

  expect(built.spheres).toHaveLength(5);
  expect(built.shape.surface.length).toBeGreaterThan(0);
  expect(built.shape.lines.length).toBeGreaterThan(0);
  expect(built.segments.length).toBeGreaterThanOrEqual(4);
});

test("gera eixos 3D sem duplicar rótulos conflitantes e destaca setas", () => {
  const built = assemble({
    type: "model",
    axes: true,
    parts: [
      {
        type: "arrow",
        from: [0, 0, 0],
        to: [1, 1, 0],
        tone: "accent",
      },
    ],
    labels: [{ at: [1.5, 0, 0], text: "X" }],
  });

  expect(built).not.toBeNull();

  if (!built) {
    return;
  }

  const texts = built.labels.map((item) => item.text);

  expect(texts).toContain("X");
  expect(texts).toContain("y");
  expect(texts).toContain("z");
  expect(texts.filter((name) => name.toLowerCase() === "x")).toHaveLength(1);
  expect(built.segments.some((segment) => segment.tone === "accent")).toBe(true);
});

test("trata entradas inválidas e predefinições conhecidas de forma defensiva", () => {
  expect(assemble(null)).toBeNull();
  expect(assemble("inválido")).toBeNull();

  const broken = assemble({
    preset: "inexistente",
    parts: [null, { type: "desconhecido" }],
  });
  const preset = assemble({
    preset: "flask",
    spin: true,
  });

  expect(broken).not.toBeNull();
  expect(broken?.preset).toBeUndefined();
  expect(broken?.shape.surface.length).toBe(0);
  expect(preset?.preset).toBe("flask");
  expect(preset?.spin).toBe(true);
});

test("renderiza Space em SSR com controles, fallback SVG, etiquetas e legenda", () => {
  const item = {
    type: "model",
    title: "Molécula de metano",
    caption: "Geometria tetraédrica em 3D",
    spin: true,
    axes: true,
    parts: [
      { type: "sphere", at: [0, 0, 0], radius: 0.3, tone: "accent" },
      { type: "sphere", at: [0.8, 0.8, 0.8], radius: 0.2, tone: "paper" },
      { type: "bond", from: [0, 0, 0], to: [0.8, 0.8, 0.8], tone: "wash" },
    ],
    labels: [{ at: [0, 0, 0], text: "C" }],
  };
  const markup = renderToStaticMarkup(createElement(Space, { item }));
  const emptyMarkup = renderToStaticMarkup(createElement(Space, { item: null }));
  const idleMarkup = renderToStaticMarkup(
    createElement(Space, { item: { preset: "globe", spin: false } }),
  );

  expect(emptyMarkup).toBe("");
  expect(markup).toContain("Molécula de metano");
  expect(markup).toContain("Pausar");
  expect(markup).toContain('aria-pressed="true"');
  expect(markup).toContain("Restaurar vista");
  expect(markup).toContain('class="visual-space"');
  expect(markup).toContain('class="visual-canvas"');
  expect(markup).toContain('viewBox="0 0 480 300"');
  expect(markup).toContain("<circle");
  expect(markup).toContain("<line");
  expect(markup).toContain('class="visual-tag"');
  expect(markup).toContain("C");
  expect(markup).toContain("Arraste para girar");
  expect(markup).toContain(
    '<figcaption class="visual-caption">Geometria tetraédrica em 3D</figcaption>',
  );
  expect(idleMarkup).toContain("Girar");
  expect(idleMarkup).toContain('aria-pressed="false"');
});

test("interrompe requestAnimationFrame quando a predefinição falha ao carregar", async () => {
  const names = [
    "document",
    "matchMedia",
    "ResizeObserver",
    "IntersectionObserver",
    "MutationObserver",
    "requestAnimationFrame",
    "cancelAnimationFrame",
  ] as const;
  const saved = names.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
  const queued = new Map<number, FrameRequestCallback>();
  const cancelled: number[] = [];
  let nextHandle = 0;
  let scheduledCount = 0;

  class StubObserver {
    observe() {}
    disconnect() {}
  }

  const fakeGl = {
    DEPTH_TEST: 0x0b71,
    ONE: 1,
    ONE_MINUS_SRC_ALPHA: 0x0303,
    VERTEX_SHADER: 0x8b31,
    FRAGMENT_SHADER: 0x8b30,
    LINK_STATUS: 0x8b82,
    isContextLost: () => false,
    getExtension: () => null,
    createProgram: () => ({}),
    createShader: () => ({}),
    shaderSource: () => {},
    compileShader: () => {},
    attachShader: () => {},
    bindAttribLocation: () => {},
    linkProgram: () => {},
    getProgramParameter: () => true,
    getUniformLocation: () => ({}),
    createBuffer: () => ({}),
    enable: () => {},
    blendFunc: () => {},
    clearColor: () => {},
  };

  const fakeCanvas = {
    width: 320,
    height: 200,
    clientWidth: 320,
    clientHeight: 200,
    getContext: () => fakeGl,
    addEventListener: () => {},
    removeEventListener: () => {},
    setAttribute: () => {},
  } as unknown as HTMLCanvasElement;

  const overrides: Record<string, unknown> = {
    document: { documentElement: { dataset: {} } },
    matchMedia: () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
    ResizeObserver: StubObserver,
    IntersectionObserver: StubObserver,
    MutationObserver: StubObserver,
    requestAnimationFrame: (callback: FrameRequestCallback) => {
      scheduledCount += 1;
      nextHandle += 1;
      queued.set(nextHandle, callback);

      return nextHandle;
    },
    cancelAnimationFrame: (handle: number) => {
      cancelled.push(handle);
      queued.delete(handle);
    },
  };

  for (const [name, value] of Object.entries(overrides)) {
    Object.defineProperty(globalThis, name, { configurable: true, value });
  }

  let failCount = 0;
  let controller: ReturnType<typeof mountSpace> | null = null;

  try {
    controller = mountSpace(
      fakeCanvas,
      {
        shape: { surface: new Float32Array(0), lines: new Float32Array(0) },
        preset: "inexistente" as unknown as ModelKey,
        floor: false,
        view: { yaw: 0, pitch: 0.3, zoom: 1 },
        spinning: true,
        labels: [],
      },
      {
        onFail: () => {
          failCount += 1;
        },
      },
    );

    controller.setView({ yaw: 0.5, pitch: 0.3, zoom: 1 });
    expect(scheduledCount).toBe(1);

    const firstTick = queued.get(1);

    queued.delete(1);
    firstTick?.(16);
    expect(scheduledCount).toBe(1);

    controller.setView({ yaw: 0.8, pitch: 0.3, zoom: 1 });
    expect(scheduledCount).toBe(2);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(failCount).toBe(1);
    expect(cancelled).toContain(2);
    expect(queued.size).toBe(0);

    controller.setView({ yaw: 1.2, pitch: 0.3, zoom: 1 });
    controller.setSpinning(false);
    controller.setSpinning(true);

    expect(scheduledCount).toBe(2);
    expect(queued.size).toBe(0);
  } finally {
    controller?.dispose();

    names.forEach((name, index) => {
      const descriptor = saved[index];

      if (descriptor) {
        Object.defineProperty(globalThis, name, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, name);
      }
    });
  }
});
