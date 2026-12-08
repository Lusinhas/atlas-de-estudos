import { expect, test } from "bun:test";
import { camera } from "~/ui/scene/camera";
import { contact } from "~/ui/scene/floor";
import { type Model, span, stride } from "~/ui/scene/geometry";
import { build } from "~/ui/scene/models";
import { type Framing, Orbit, rig } from "~/ui/scene/motion";
import { models } from "~/ui/scene/presets";

const band: Framing = { preset: "band", still: false, orbit: true, floor: false };
const hero: Framing = { preset: "hero", still: false, orbit: false, floor: true };
const icon: Framing = { preset: "band", still: true, orbit: false, floor: true };

function drawing({ surface, lines }: Model) {
  const points = Array.from(surface);

  for (let segment = 0; segment < lines.length; segment += span) {
    for (const start of [segment, segment + 3]) {
      points.push(...lines.subarray(start, start + 3), 0, 0, 0, 0, 0, 0, 0);
    }
  }

  return Float32Array.from(points);
}

function screen(view: Float32Array, model: Float32Array, mesh: Float32Array) {
  const edges = { left: 1, right: -1, low: 1, high: -1 };

  for (let vertex = 0; vertex < mesh.length; vertex += stride) {
    const local = [mesh[vertex], mesh[vertex + 1], mesh[vertex + 2], 1];
    const world = [0, 1, 2, 3].map((row) =>
      local.reduce((sum, value, column) => sum + model[column * 4 + row] * value, 0),
    );
    const [x, y, , w] = [0, 1, 2, 3].map((row) =>
      world.reduce((sum, value, column) => sum + view[column * 4 + row] * value, 0),
    );

    edges.left = Math.min(edges.left, x / w);
    edges.right = Math.max(edges.right, x / w);
    edges.low = Math.min(edges.low, y / w);
    edges.high = Math.max(edges.high, y / w);
  }

  return {
    ...edges,
    outer: Math.max(-edges.left, edges.right, -edges.low, edges.high),
  };
}

test("os ícones parados ocupam a caixa com a mesma margem e ficam centralizados", async () => {
  for (const model of models) {
    const shape = await build(model);
    const setup = rig(icon);
    const orbit = new Orbit(setup);

    orbit.update(0);

    const lens = camera(setup, 1, shape, contact(shape.surface, true, setup.opening));
    const edges = screen(lens.view, orbit.matrices[0], drawing(shape));
    const widest = Math.max(edges.right - edges.left, edges.high - edges.low) / 2;
    const centered = Math.abs(edges.left + edges.right) < 0.1;
    const fitted = {
      model,
      inside: edges.outer <= 0.79,
      filled: widest > 0.5,
      centered,
    };

    expect(fitted).toEqual({ model, inside: true, filled: true, centered: true });
  }
});

test("a abertura não corta a pilha em nenhum ponto da volta", async () => {
  const shape = await build("stack");
  const setup = rig(hero);
  const view = camera(setup, 560 / 440, shape, contact(shape.surface, true)).view;
  const orbit = new Orbit(setup);

  for (let time = 0; time < 36; time += 0.75) {
    orbit.update(time);
    expect(screen(view, orbit.matrices[0], shape.surface).outer).toBeLessThan(0.9);
  }
});

test("a faixa mantém o objeto e as órbitas no quadro", () => {
  const setup = rig(band);
  const { view } = camera(setup, 1);
  const orbit = new Orbit(setup);
  const unit = Float32Array.from({ length: stride * 6 }, (_, index) => {
    const axis = Math.floor(index / stride);

    return index % stride === axis % 3 ? (axis < 3 ? 1 : -1) : 0;
  });

  for (let time = 0; time < 60; time += 0.5) {
    orbit.update(time);

    for (let index = 0; index < orbit.count; index++) {
      expect(screen(view, orbit.matrices[index], unit).outer).toBeLessThan(0.98);
    }
  }
});
