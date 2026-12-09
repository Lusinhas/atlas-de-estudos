import { stride } from "~/ui/scene/geometry";
import { build } from "~/ui/scene/models";
import { models } from "~/ui/scene/presets";

export const shapes = await Promise.all(
  models.map(async (model) => ({ model, ...(await build(model)) })),
);

export const published =
  "book clipboard notebook papers stack cap calculator pencil stopwatch target " +
  "padlock magnifier gear laptop phone bubble globe flask magnet bulb plant ball " +
  "palette temple scales signpost";

export function vertices(surface: Float32Array) {
  return Array.from({ length: surface.length / stride }, (_, index) =>
    Array.from(surface.subarray(index * stride, index * stride + stride)),
  );
}
