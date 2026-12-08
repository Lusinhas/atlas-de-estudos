import { expect, test } from "bun:test";
import { contact, plane } from "~/ui/scene/floor";
import { lowest, stride } from "~/ui/scene/geometry";
import { build } from "~/ui/scene/models";
import { style } from "~/ui/scene/pen";
import { fit } from "~/ui/scene/render/raster";
import { marks, resolve } from "~/ui/scene/view/settings";

test("as predefinições escolhem órbitas e apoiam a abertura e os ícones no chão", () => {
  expect(resolve("book", {})).toEqual({
    model: "book",
    preset: "band",
    still: false,
    variant: "illustration",
    orbit: true,
    floor: false,
  });
  expect(resolve("stack", { preset: "hero" })).toMatchObject({
    orbit: false,
    floor: true,
  });
  expect(resolve("flask", { still: true })).toMatchObject({
    orbit: false,
    floor: true,
  });
  expect(resolve("gear", { orbit: false, floor: false, still: true })).toMatchObject({
    orbit: false,
    floor: false,
  });
});

test("os atributos do HTML registram o modelo, a predefinição e o chão", () => {
  expect(marks(resolve("book", {}))).toEqual({
    "data-scene": "book",
    "data-preset": undefined,
    "data-variant": undefined,
    "data-still": undefined,
    "data-orbit": "",
    "data-floor": undefined,
  });
  expect(marks(resolve("stack", { preset: "hero" }))).toMatchObject({
    "data-preset": "hero",
    "data-orbit": undefined,
    "data-floor": "",
  });
  expect(marks(resolve("flask", { still: true }))).toMatchObject({ "data-still": "" });
});

test("a resolução acompanha a caixa, a densidade da tela e o limite de pixels", () => {
  const canvas = { clientWidth: 240, clientHeight: 180, width: 240, height: 180 };
  const huge = { clientWidth: 2000, clientHeight: 1500, width: 1, height: 1 };

  expect(fit(canvas, 2)).toBe(true);
  expect(canvas).toMatchObject({ width: 480, height: 360 });
  expect(fit(canvas, 2)).toBe(false);
  expect(fit({ ...canvas, clientWidth: 0, clientHeight: 0 }, 1)).toBe(true);
  expect(fit(huge, 2)).toBe(true);
  expect(huge.width * huge.height).toBeLessThanOrEqual(1_600_000 * 1.01);
});

test("a sombra hachurada encosta no ponto mais baixo e cobre a base", async () => {
  const { surface } = await build("book");
  const shadow = contact(surface, true, -0.55);
  const floating = contact(surface, false);
  const data = plane(surface);

  expect(shadow.matrix[13]).toBeCloseTo(lowest(surface), 6);
  expect(shadow.matrix[0]).toBeGreaterThan(0.2);
  expect(shadow.matrix[10]).toBeGreaterThan(0.1);
  expect(shadow.strength).toBeGreaterThan(0);
  expect(floating.strength).toBe(0);
  expect(data).toHaveLength(surface.length + 6 * stride);
  expect(data[surface.length + 4]).toBe(1);
});

test("os ícones pequenos engrossam o traço, somem com os detalhes e aliviam a hachura", () => {
  const lens = { view: new Float32Array(16), eye: new Float32Array(3), reach: 1 };
  const small = style(
    { clientWidth: 40, clientHeight: 40, width: 80, height: 80 },
    lens,
  );
  const large = style(
    { clientWidth: 128, clientHeight: 128, width: 256, height: 256 },
    lens,
  );

  expect(small.pen / 2).toBeGreaterThan(large.pen / 2);
  expect(small.least).toBeGreaterThan(0.6);
  expect(large.least).toBe(0);
  expect(small.crossing).toBe(0);
  expect(large.crossing).toBe(1);
  expect(large.density).toBeGreaterThan(small.density);
});
