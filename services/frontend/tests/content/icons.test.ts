import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Icon } from "~/ui/elements";
import { glyphs } from "~/ui/glyphs";

const vocabulary = [
  "search",
  "home",
  "padlock",
  "lock",
  "lesson",
  "question",
  "edit",
  "annotation",
  "correct",
  "save",
  "exam",
  "track",
  "notebook",
  "devices",
  "sync",
  "adjust",
  "arrow",
  "back",
  "next",
  "down",
  "clock",
  "compass",
  "bookmark",
  "later",
  "history",
  "download",
  "externalFile",
  "account",
  "user",
  "enroll",
  "login",
  "logout",
  "book",
  "note",
  "check",
  "done",
  "success",
  "info",
  "alert",
  "error",
  "help",
  "essay",
  "menu",
  "star",
  "close",
  "phone",
  "key",
  "plus",
  "minus",
  "mail",
  "mailed",
  "shield",
  "refresh",
  "show",
  "hide",
  "dot",
  "shuffle",
  "at",
  "untimed",
];
const rectangle = /M(\d+) (\d+)h(\d+)v(\d+)(?:H(\d+)|h-(\d+))z/g;

test("o vocabulário de ícones desenha cada nome com pixels inteiros na grade", () => {
  for (const name of vocabulary) {
    const path = glyphs[name];
    expect(path, name).toBeString();

    const pixels = new Set<string>();
    let area = 0;

    for (const match of path.matchAll(rectangle)) {
      const [x, y, width, height] = match.slice(1, 5).map(Number);
      area += width * height;
      expect(x + width <= 16 && y + height <= 16, name).toBe(true);

      for (let row = y; row < y + height; row++) {
        for (let column = x; column < x + width; column++) {
          pixels.add(`${column},${row}`);
        }
      }
    }

    expect(path.replace(rectangle, ""), name).toBe("");
    expect(pixels.size, name).toBe(area);
    expect(area, name).toBeGreaterThan(0);
  }
});

test("os ícones ajustam o tamanho à grade e usam um desenho conhecido", () => {
  const side = (size: number) => {
    const markup = renderToStaticMarkup(Icon({ name: "search", size }));

    return Number(markup.match(/width="(\d+)"/)?.[1]);
  };

  expect([12, 16, 20, 23, 24, 32, 35].map(side)).toEqual([16, 16, 16, 16, 32, 32, 32]);

  for (const name of ["constructor", "__proto__", "toString", "inexistente"]) {
    const markup = renderToStaticMarkup(Icon({ name }));

    expect(markup, name).toContain(`d="${glyphs.lesson}"`);
    expect(markup, name).toContain('shape-rendering="crispEdges"');
    expect(markup, name).toContain('aria-hidden="true"');
  }
});
