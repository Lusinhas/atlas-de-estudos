import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { artworkTest } from "../../../../tests/inputs/bun";
import { courseCover, sectionCover } from "../../src/ui/art";
import { Art, Page } from "../../src/ui/layout";
import { renderRoute } from "./index";

const catalogs = [
  ["aulas", "library"],
  ["questoes", "questions"],
  ["provas", "exams"],
  ["redacoes", "writing"],
  ["treinos", "tracks"],
  ["busca", "search"],
  ["caderno", "notebook"],
  ["sincronizar", "sync"],
] as const;

function Catalog() {
  return <Page title="Catálogo" />;
}

test("public catalogs keep a two-panel mast and their own illustration", async () => {
  const urls = new Set<string>();

  for (const [route, slot] of catalogs) {
    const path = `/${route}`;
    const html = await renderRoute({ path, Component: Catalog }, path);
    const cover = sectionCover(slot);
    const url = cover?.url ?? "";

    expect(html).toContain('<header class="mast"><div class="mastCopy">');
    expect(html).toContain('<h1>Catálogo</h1></div><div class="mastArt">');
    expect(html).toContain(`src="${url}"`);

    if (url.startsWith("/")) {
      expect(cover?.fallback).toStartWith("https://cdn-icons-png.flaticon.com/512/");
    } else {
      expect(url).toStartWith("https://cdn-icons-png.flaticon.com/512/");
    }

    urls.add(url);
  }

  expect(urls.size).toBe(catalogs.length);
});

test("details have a compact mast without an art column and admin keeps its cover", async () => {
  const detail = await renderRoute(
    { path: "/provas/:id", Component: Catalog },
    "/provas/a",
  );
  const desk = await renderRoute({ path: "/admin", Component: Catalog }, "/admin");

  expect(detail).toContain('<header class="mast compact"><div class="mastCopy">');
  expect(detail).not.toContain("mastArt");
  expect(desk).toContain('class="mastCopy"');
  expect(desk).toContain('class="mastArt"');
});

test("courses keep the intrinsic cover and unknown artwork is omitted", () => {
  expect(courseCover("matematica")).toEqual({
    url: "/art/courses/matematica.webp",
    width: 512,
    height: 512,
  });
  expect(sectionCover("outra")).toBeUndefined();
  expect(renderToStaticMarkup(<Art name="course/desconhecido" />)).toBe("");
  expect(renderToStaticMarkup(<Art name="natureza" />)).toContain(
    'src="/art/sections/area-natureza.webp"',
  );
});

artworkTest(
  "the local catalog illustrations exist and the writing covers are transparent",
  async () => {
    for (const [, slot] of catalogs) {
      const url = sectionCover(slot)?.url;

      if (url?.startsWith("/")) {
        expect(
          await Bun.file(new URL(`../../public${url}`, import.meta.url)).exists(),
        ).toBe(true);
      }
    }

    for (const slot of ["strategy", "proposal"]) {
      const url = sectionCover(slot)?.url;
      expect(url).toBe(`/art/sections/${slot}.png`);

      const file = Bun.file(new URL(`../../public${url}`, import.meta.url));
      const header = new Uint8Array(await file.slice(0, 26).arrayBuffer());
      expect(header[25]).toBe(6);
    }
  },
);

test("a writing proposal uses its own cover with the section artwork as fallback", () => {
  const html = renderToStaticMarkup(
    <Art name="section/proposal" cover={{ url: "/api/acervo/midia/capa.webp" }} />,
  );

  expect(html).toContain('src="/api/acervo/midia/capa.webp"');
  expect(html).toContain('data-fallback="/art/sections/proposal.png"');
});
