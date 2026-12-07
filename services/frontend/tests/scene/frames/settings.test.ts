import { expect, test } from "bun:test";
import { floored, lowest } from "~/ui/scene/gpu";
import { fit } from "~/ui/scene/render/raster";
import { marks, resolve } from "~/ui/scene/view/settings";

test("as predefinições escolhem órbitas e chão e desenham na resolução da caixa", () => {
  expect(resolve("book", {})).toEqual({
    model: "book",
    preset: "band",
    still: false,
    orbit: true,
    floor: false,
    grain: 1,
  });
  expect(resolve("stack", { preset: "hero" })).toMatchObject({
    orbit: false,
    floor: false,
    grain: 1,
  });
  expect(resolve("flask", { still: true })).toMatchObject({
    orbit: false,
    grain: 1,
  });
  expect(resolve("gear", { orbit: false, floor: true, grain: 5 })).toMatchObject({
    orbit: false,
    floor: true,
    grain: 5,
  });
});

test("os atributos do HTML registram o modelo, a predefinição e o grão", () => {
  expect(marks(resolve("book", {}))).toEqual({
    "data-scene": "book",
    "data-preset": undefined,
    "data-still": undefined,
    "data-orbit": "",
    "data-floor": undefined,
    "data-grain": 1,
  });
  expect(marks(resolve("stack", { preset: "hero", floor: true }))).toMatchObject({
    "data-preset": "hero",
    "data-orbit": undefined,
    "data-floor": "",
    "data-grain": 1,
  });
  expect(marks(resolve("flask", { still: true }))).toMatchObject({
    "data-still": "",
    "data-grain": 1,
  });
});

test("a resolução acompanha a caixa desenhada e o grão escolhido", () => {
  const canvas = { clientWidth: 240, clientHeight: 180, width: 96, height: 96 };

  expect(fit(canvas, 4)).toBe(true);
  expect(canvas).toMatchObject({ width: 60, height: 45 });
  expect(fit(canvas, 4)).toBe(false);
  expect(fit({ ...canvas, clientWidth: 0, clientHeight: 0 }, 3)).toBe(true);
});

test("o chão xadrez entra sob o objeto e encosta no ponto mais baixo", () => {
  const mesh = Float32Array.from([0, -0.4, 0, 0, 1, 0, 0, 1, 0.5, 0, 0, 1, 0, 0]);
  const data = floored(mesh);

  expect(lowest(mesh)).toBeCloseTo(-0.4, 6);
  expect(data).toHaveLength(mesh.length + 6 * 7);
  expect(data[mesh.length + 4]).toBe(1);
});
