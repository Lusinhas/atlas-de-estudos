import { expect, test } from "bun:test";
import { span, stride } from "~/ui/scene/geometry";
import { build } from "~/ui/scene/models";
import { finish, tone } from "~/ui/scene/palette";
import { isModel, labels, models } from "~/ui/scene/presets";

const shapes = await Promise.all(
  models.map(async (model) => ({ model, ...(await build(model)) })),
);

const published =
  "book clipboard notebook papers stack cap calculator pencil stopwatch target " +
  "padlock magnifier gear laptop phone bubble globe flask magnet bulb plant ball " +
  "palette temple scales signpost";

function vertices(surface: Float32Array) {
  return Array.from({ length: surface.length / stride }, (_, index) =>
    Array.from(surface.subarray(index * stride, index * stride + stride)),
  );
}

test("as chaves gravadas dos ícones seguem a lista publicada", () => {
  expect(models.join(" ")).toBe(published);
});

test("cada chave tem um nome em português único", () => {
  const names = models.map((model) => labels[model]);

  expect(names.every((name) => name.trim().length > 0)).toBe(true);
  expect(new Set(names).size).toBe(models.length);
  expect(labels.flask).toBe("Frasco de laboratório");
});

test("cada objeto ocupa a esfera unitária sem ultrapassá-la", () => {
  for (const { model, surface, lines } of shapes) {
    const radii = vertices(surface).map(([x, y, z]) => Math.hypot(x, y, z));
    const widest = Math.max(...radii);

    expect({ model, inside: widest <= 1 + 1e-5 }).toEqual({ model, inside: true });
    expect(surface.every(Number.isFinite) && lines.every(Number.isFinite)).toBe(true);
  }
});

test("as normais e os contornos são unitários e seguem a face", () => {
  for (const { surface } of shapes) {
    const points = vertices(surface);

    for (let index = 0; index < points.length; index += 3) {
      const [a, b, c] = points.slice(index, index + 3);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ];

      expect(Math.abs(Math.hypot(a[3], a[4], a[5]) - 1)).toBeLessThan(1e-4);
      expect(Math.abs(Math.hypot(a[7], a[8], a[9]) - 1)).toBeLessThan(1e-4);
      expect(cross[0] * a[3] + cross[1] * a[4] + cross[2] * a[5]).toBeGreaterThan(0);
    }
  }
});

test("cada objeto cabe no orçamento de triângulos e tem traços de tinta", () => {
  for (const { model, surface, lines } of shapes) {
    const triangles = surface.length / stride / 3;
    const strokes = lines.length / span;

    expect({
      model,
      fits: triangles >= 60 && triangles <= 4000,
      inked: strokes >= 12,
    }).toEqual({
      model,
      fits: true,
      inked: true,
    });
  }
});

test("os materiais usam papel, aguada, tinta e no máximo um destaque", () => {
  const slots = new Set<number>(Object.values(tone));
  const finishes = new Set<number>(Object.values(finish));

  for (const { surface } of shapes) {
    const used = new Set(vertices(surface).map((vertex) => vertex[6]));

    for (const material of used) {
      expect(slots.has(material % 16)).toBe(true);
      expect(finishes.has(material - (material % 16))).toBe(true);
    }
  }
});

test("o catálogo recusa nomes fora da lista e reaproveita malhas prontas", async () => {
  expect(isModel("globe")).toBe(true);
  expect(isModel("rocket")).toBe(false);
  expect(isModel("toString")).toBe(false);
  expect(isModel(undefined)).toBe(false);
  expect(await build("globe")).toBe(await build("globe"));
});
