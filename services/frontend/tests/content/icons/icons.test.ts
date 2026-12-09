import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Icon } from "~/ui/elements";
import { glyph, glyphs } from "~/ui/glyphs";
import { pathData, vocabulary } from "./vocabulary";

test("o vocabulário de ícones tem um desenho vetorial para cada nome", () => {
  for (const name of vocabulary) {
    expect(Object.hasOwn(glyphs, name), name).toBe(true);

    const [box, ...paths] = glyphs[name];
    expect([16, 32], name).toContain(box);
    expect(paths.length, name).toBeGreaterThan(0);

    for (const path of paths) {
      expect(path, name).toMatch(pathData);
    }
  }
});

test("os ícones respeitam o tamanho pedido e usam um desenho conhecido", () => {
  const side = (size: number) => {
    const markup = renderToStaticMarkup(Icon({ name: "search", size }));

    return Number(markup.match(/width="(\d+)"/)?.[1]);
  };

  expect([16, 20, 24, 32].map(side)).toEqual([16, 20, 24, 32]);

  for (const name of ["constructor", "__proto__", "toString", "inexistente"]) {
    const markup = renderToStaticMarkup(Icon({ name }));
    const [, first] = glyph("lesson");

    expect(markup, name).toContain(`d="${first}"`);
    expect(markup, name).toContain('aria-hidden="true"');
    expect(markup, name).toContain('fill="currentColor"');
  }
});

test("o ícone com rótulo é anunciado como imagem", () => {
  const markup = renderToStaticMarkup(Icon({ name: "offline", label: "Sem conexão" }));

  expect(markup).toContain('role="img"');
  expect(markup).toContain('aria-label="Sem conexão"');
  expect(markup).not.toContain("aria-hidden");
});
