import { camera } from "~/ui/scene/camera";
import { contact } from "~/ui/scene/floor";
import { type Model, span, stride } from "~/ui/scene/geometry";
import { build } from "~/ui/scene/models";
import { type Framing, Orbit, rig } from "~/ui/scene/motion";
import type { models } from "~/ui/scene/presets";

type Key = (typeof models)[number];

export async function framed(model: Key, framing: Framing, reach: number) {
  const shape = await build(model);
  const setup = rig(framing);
  const orbit = new Orbit(setup);

  orbit.update(0);

  const shadow = contact(shape.surface, setup.floor, setup.opening);
  const { view } = camera(setup, 1, shape, shadow);
  const edges = screen(view, orbit.matrices[0], drawing(shape));
  const widest = Math.max(edges.right - edges.left, edges.high - edges.low) / 2;

  return {
    model,
    inside: edges.outer <= reach,
    filled: widest > 0.5,
    centered: Math.abs(edges.left + edges.right) < 0.1,
  };
}

export function screen(view: Float32Array, model: Float32Array, mesh: Float32Array) {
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

function drawing({ surface, lines }: Model) {
  const points = Array.from(surface);

  for (let segment = 0; segment < lines.length; segment += span) {
    for (const start of [segment, segment + 3]) {
      points.push(...lines.subarray(start, start + 3), 0, 0, 0, 0, 0, 0, 0);
    }
  }

  return Float32Array.from(points);
}
