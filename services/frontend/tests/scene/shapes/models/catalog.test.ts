import { expect, test } from "bun:test";
import { build } from "~/ui/scene/models";
import { isModel, labels, models } from "~/ui/scene/presets";
import { published, shapes, vertices } from "./fixture";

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

test("o catálogo recusa nomes fora da lista e reaproveita malhas prontas", async () => {
  expect(isModel("globe")).toBe(true);
  expect(isModel("rocket")).toBe(false);
  expect(isModel("toString")).toBe(false);
  expect(isModel(undefined)).toBe(false);
  expect(await build("globe")).toBe(await build("globe"));
});
