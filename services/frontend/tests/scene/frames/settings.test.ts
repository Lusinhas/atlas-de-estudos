import { expect, test } from "bun:test";
import { floored, lowest } from "~/ui/scene/gpu";
import { fit } from "~/ui/scene/render/raster";
import { marks, read, resolve } from "~/ui/scene/view/settings";

test("as predefinições escolhem órbitas, chão e grão quando a página não informa", () => {
  expect(resolve("book", {}, 384)).toEqual({
    model: "book",
    preset: "band",
    still: false,
    orbit: true,
    floor: false,
    grain: 4,
  });
  expect(resolve("stack", { preset: "hero" }, 560)).toMatchObject({
    orbit: false,
    floor: true,
    grain: 3,
  });
  expect(resolve("flask", { still: true }, 64)).toMatchObject({
    orbit: false,
    grain: 2,
  });
  expect(resolve("flask", { still: true }, 128)).toMatchObject({ grain: 3 });
  expect(resolve("gear", { orbit: false, floor: true, grain: 5 }, 240)).toMatchObject({
    orbit: false,
    floor: true,
    grain: 5,
  });
});

test("os atributos do HTML recriam as mesmas escolhas nas listagens sem hidratação", () => {
  for (const settings of [
    resolve("book", {}, 384),
    resolve("stack", { preset: "hero" }, 560),
    resolve("flask", { still: true }, 64),
  ]) {
    const dataset: Record<string, string> = {};

    for (const [name, value] of Object.entries(marks(settings))) {
      if (value !== undefined) {
        dataset[name.slice(5)] = String(value);
      }
    }

    expect(read({ dataset })).toEqual(settings);
  }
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
