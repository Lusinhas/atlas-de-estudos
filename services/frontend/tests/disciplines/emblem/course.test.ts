import { expect, test } from "bun:test";
import { createElement } from "react";
import { CourseIcon } from "~/features/study/layout";
import { emblemScenes } from "~/ui/emblem";
import { flask, globe, markup } from "./fixture";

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
