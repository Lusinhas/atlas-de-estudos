import { expect, test } from "bun:test";

import { bookletLabel } from "../../src/data";
import { presentation } from "../../src/pages/editor/metadata";
import { intercept } from "../render/requests";
import { renderRoute } from "../render/route";
import { identity, route, signed } from "./index";

test("the editorial list names every part of the Unesp edition once", async () => {
  const booklet = "Meio de ano · Conhecimentos específicos · Dia 1";
  const exam = {
    id: "unesp",
    title: `Unesp · 2024 · 2ª fase · ${booklet}`,
    booklet,
    year: 2024,
    phase: "2ª fase",
    institution: { shortName: "Unesp" },
    questionCount: 24,
    kind: "vestibular",
  };
  const fetcher = intercept(async (input) =>
    Response.json(
      String(input).includes("/me")
        ? identity
        : { items: [exam], page: 1, pageSize: 20, total: 1 },
    ),
  );

  try {
    const html = await renderRoute(route, "/admin/provas", signed);
    const row = html.slice(html.indexOf('aria-label="Registros editoriais"'));

    expect(row).toContain(`<h3>${booklet}</h3>`);
    expect(row).toContain("Unesp · 2024 · 2ª fase");

    for (const part of [...exam.title.split(" · "), "Vestibular", "24 questões"]) {
      expect(row.split(part)).toHaveLength(2);
    }
  } finally {
    fetcher.mockRestore();
  }
});

test("a distinct editorial title and the exam classification keep their meaning", () => {
  const edition = presentation("exams", {
    title: "Prova de cartografia",
    institution: { shortName: "FAMEMA" },
    year: 2024,
    booklet: "",
    kind: "diagnostico",
  });

  expect(edition.title).toBe("Prova de cartografia");
  expect(edition.meta).toEqual(["FAMEMA · 2024", "Diagnóstico"]);
});

test("a separate booklet is kept and Enem appears once as the board", () => {
  const edition = presentation("exams", {
    title: "Leitura e interpretação",
    institution: { shortName: "Enem" },
    year: 2026,
    phase: "1º dia",
    booklet: "Caderno azul",
    kind: "enem",
  });

  expect(edition.title).toBe("Leitura e interpretação");
  expect(edition.meta).toEqual(["Enem · 2026 · 1º dia", "Caderno azul"]);
  expect(presentation("exams", {}).title).toBe("Caderno de prova");
});

test("public and editorial booklets capitalize categories and preserve authored text", () => {
  const booklet = "caderno V1 · inglês · braile e ledor · reaplicação/PPL";
  const title = "Caderno V1 · Inglês · Braile e ledor · Reaplicação/PPL";
  const edition = presentation("exams", {
    title: `Fuvest · 2027 · ${booklet}`,
    institution: { shortName: "Fuvest" },
    year: 2027,
    booklet,
  });

  expect(edition.title).toBe(title);
  expect(bookletLabel(booklet)).toBe(title);
  expect(bookletLabel("e se o mundo fosse azul?")).toBe("e se o mundo fosse azul?");
});
