import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Emblem, emblemScenes } from "~/ui/emblem";
import { style } from "~/ui/scene/pen";
import { marks, resolve } from "~/ui/scene/view/settings";

const lens = { view: new Float32Array(16), eye: new Float32Array(3), reach: 1 };
const flask = { kind: "preset", name: "flask" } as const;
const photo = { kind: "image", key: "media/frasco.png", alt: "Frasco" } as const;

function box(side: number) {
  return { clientWidth: side, clientHeight: side, width: side * 2, height: side * 2 };
}

test("o traço de ícone fica parado, sem sombra e marcado no HTML", () => {
  const glyph = resolve("flask", { variant: "glyph", floor: true });

  expect(glyph).toMatchObject({ still: true, orbit: false, floor: false });
  expect(marks(glyph)).toMatchObject({
    "data-variant": "glyph",
    "data-still": "",
    "data-floor": undefined,
  });
  expect(marks(resolve("flask", { still: true }))["data-variant"]).toBeUndefined();
});

test("o traço de ícone acompanha a espessura dos ícones da interface", () => {
  const pens = [20, 24, 32].map((side) => style(box(side), lens, true).pen / 2);

  expect(pens).toEqual([1, 1.2, 1.5]);
  expect(style(box(24), lens, true)).toMatchObject({
    trace: 0.7,
    crossing: 0,
    least: 0.99,
    glyph: 1,
  });
  expect(style(box(24), lens).glyph).toBe(0);
});

test("o ícone compacto põe o traço de 24 px numa caixa de 40 px", () => {
  const preset = renderToStaticMarkup(
    createElement(Emblem, {
      sources: [flask],
      size: 40,
      variant: "glyph",
      decorative: true,
    }),
  );
  const image = renderToStaticMarkup(
    createElement(Emblem, { sources: [photo], size: 40, variant: "glyph" }),
  );

  expect(preset).toContain('data-variant="glyph" data-emblem="flask" data-size="24"');
  expect(preset).toContain('data-scene="flask" data-variant="glyph" data-still=""');
  expect(preset).not.toContain("data-floor");
  expect(image).toContain('data-variant="glyph" data-kind="image"');
  expect(image).toContain('alt="Frasco"');
});

test("as listagens sem hidratação mantêm o traço de ícone", () => {
  const glyph = { emblem: "flask", size: "24", variant: "glyph" };
  const figure = { emblem: "globe", size: "40", variant: "outro" };
  const boxes = [{ dataset: glyph }, { dataset: figure }] as unknown as HTMLElement[];
  const root = { querySelectorAll: () => boxes } as unknown as ParentNode;
  const scenes = emblemScenes(root).map(([, scene]) => scene.props);

  expect(scenes).toEqual([
    { model: "flask", still: true, size: 24, variant: "glyph" },
    { model: "globe", still: true, size: 40 },
  ]);
});
