import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CourseIcon } from "~/features/study/layout";
import { Emblem, emblemIcon, emblemScenes, neutralIcon } from "~/ui/emblem";

const flask = { kind: "preset", name: "flask" } as const;
const globe = { kind: "preset", name: "globe" } as const;
const photo = { kind: "image", key: "media/tubo de ensaio.png", alt: "Tubo" } as const;

function markup(element: Parameters<typeof renderToStaticMarkup>[0]) {
  return renderToStaticMarkup(element);
}

test("o ícone da disciplina vem antes do ícone da categoria e do ícone neutro", () => {
  expect(emblemIcon(flask, globe)).toEqual(flask);
  expect(emblemIcon(null, globe)).toEqual(globe);
  expect(emblemIcon(undefined, photo)).toEqual(photo);
  expect(emblemIcon(null, null)).toEqual(neutralIcon);
  expect(neutralIcon).toEqual({ kind: "preset", name: "book" });
});

test("formatos inesperados da API passam para a próxima opção", () => {
  const unknown = { kind: "preset", name: "foguete" };
  const blank = { kind: "image", key: " ", alt: "Sem chave" };

  expect(emblemIcon(unknown, globe)).toEqual(globe);
  expect(emblemIcon(blank, "flask", 3)).toEqual(neutralIcon);
  expect(emblemIcon({ kind: "image", key: "a.png" })).toEqual({
    kind: "image",
    key: "a.png",
    alt: "",
  });
});

test("um ícone predefinido vira um objeto 3D parado com o nome em português", () => {
  const named = markup(createElement(Emblem, { sources: [flask], size: 56 }));
  const decorative = markup(
    createElement(Emblem, { sources: [flask], size: 40, decorative: true }),
  );

  expect(named).toContain('data-emblem="flask" data-size="56"');
  expect(named).toContain('role="img" aria-label="Frasco de laboratório"');
  expect(named).toContain('data-still=""');
  expect(decorative).toContain('aria-hidden="true"');
  expect(decorative).not.toContain("aria-label");
  expect(decorative).not.toContain("data-label");
});

test("uma imagem própria ocupa a mesma caixa com a chave codificada", () => {
  const named = markup(createElement(Emblem, { sources: [photo], size: 64 }));
  const decorative = markup(
    createElement(Emblem, { sources: [photo], size: 64, decorative: true }),
  );

  expect(named).toContain('style="--emblem-size:64px" data-kind="image"');
  expect(named).toContain('src="/api/assets/media/tubo%20de%20ensaio.png"');
  expect(named).toContain('alt="Tubo"');
  expect(named).toContain('width="64" height="64"');
  expect(decorative).toContain('alt=""');
});

test("a linha do curso usa o ícone da categoria quando a disciplina não tem um", () => {
  const own = markup(
    createElement(CourseIcon, {
      course: { icon: globe, category: { slug: "x", name: "X", icon: flask } },
    }),
  );
  const inherited = markup(
    createElement(CourseIcon, {
      course: { icon: null, category: { slug: "x", name: "X", icon: flask } },
    }),
  );
  const neutral = markup(createElement(CourseIcon, { course: { category: null } }));

  expect(own).toContain('data-emblem="globe"');
  expect(inherited).toContain('data-emblem="flask"');
  expect(neutral).toContain('data-emblem="book"');
});

test("as páginas sem hidratação recebem uma ilha para cada objeto 3D", () => {
  const box = (dataset: Record<string, string>) =>
    ({ dataset }) as unknown as HTMLElement;
  const boxes = [
    box({ emblem: "flask", size: "40" }),
    box({ emblem: "globe", size: "128", label: "Globo" }),
    box({ emblem: "foguete", size: "40" }),
    box({ emblem: "book", size: "0" }),
  ];
  const root = { querySelectorAll: () => boxes } as unknown as ParentNode;
  const islands = emblemScenes(root);

  expect(islands.map(([element]) => element)).toEqual([boxes[0], boxes[1]]);
  expect(islands[0][1].props).toEqual({ model: "flask", still: true, size: 40 });
  expect(islands[1][1].props).toEqual({
    model: "globe",
    still: true,
    size: 128,
    label: "Globo",
  });
});
