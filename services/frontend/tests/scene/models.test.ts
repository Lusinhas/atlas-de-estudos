import { expect, test } from "bun:test";
import { stride } from "~/ui/scene/geometry";
import { build, isModel, models } from "~/ui/scene/models";
import { tone } from "~/ui/scene/palette";

const meshes = models.map((model) => ({ model, data: build(model) }));

function vertices(data: Float32Array) {
  return Array.from({ length: data.length / stride }, (_, index) =>
    Array.from(data.subarray(index * stride, index * stride + stride)),
  );
}

test("o catálogo constrói os dez objetos de estudo", () => {
  expect(models).toEqual([
    "book",
    "clipboard",
    "pencil",
    "stopwatch",
    "target",
    "notebook",
    "padlock",
    "magnifier",
    "globe",
    "gear",
  ]);

  for (const { data } of meshes) {
    expect(data.length % (stride * 3)).toBe(0);
    expect(data.every(Number.isFinite)).toBe(true);
  }
});

test("cada objeto ocupa a esfera unitária sem ultrapassá-la", () => {
  for (const { model, data } of meshes) {
    const radii = vertices(data).map(([x, y, z]) => Math.hypot(x, y, z));
    const widest = Math.max(...radii);

    expect({ model, inside: widest <= 1 + 1e-5 }).toEqual({ model, inside: true });
    expect({ model, filled: widest > 0.999 }).toEqual({ model, filled: true });
  }
});

test("as normais são unitárias e seguem a orientação dos triângulos", () => {
  for (const { data } of meshes) {
    const points = vertices(data);

    for (let index = 0; index < points.length; index += 3) {
      const [a, b, c] = points.slice(index, index + 3);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ];
      const facing = cross[0] * a[3] + cross[1] * a[4] + cross[2] * a[5];

      expect(Math.abs(Math.hypot(a[3], a[4], a[5]) - 1)).toBeLessThan(1e-4);
      expect(facing).toBeGreaterThan(0);
    }
  }
});

test("a contagem de triângulos cabe no orçamento de cada cena", () => {
  const counts = meshes.map(({ data }) => data.length / stride / 3);
  const total = counts.reduce((sum, count) => sum + count, 0);

  expect(Math.min(...counts)).toBeGreaterThanOrEqual(60);
  expect(Math.max(...counts)).toBeLessThanOrEqual(2000);
  expect(total).toBeLessThanOrEqual(8000);
});

test("os tons apontam apenas para posições da paleta", () => {
  const slots = new Set<number>(Object.values(tone));

  for (const { data } of meshes) {
    const used = new Set(vertices(data).map((vertex) => vertex[6]));

    expect([...used].every((value) => slots.has(value))).toBe(true);
    expect(used.has(tone.area)).toBe(true);
  }
});

test("o catálogo recusa nomes fora da lista", () => {
  expect(isModel("globe")).toBe(true);
  expect(isModel("rocket")).toBe(false);
  expect(isModel("toString")).toBe(false);
  expect(isModel(undefined)).toBe(false);
});
