import { expect, test } from "bun:test";

import { attachment, examPath, listing, pageCount } from "../../src/data";
import { localHref } from "../../src/data/notebook";

import { query } from "./fixture";

test("exam links identify the exact booklet in the selected edition", () => {
  const link = examPath({
    id: "prova&4",
    institution: { name: "Unesp", shortName: "Unesp", slug: "unesp" },
    year: 2026,
  });

  expect(link).toBe("/provas/unesp/2026?caderno=prova%264");
});

test("catalog filters preserve repeated values and remove unrelated parameters", () => {
  const request = query([
    ["anos", " 2024 "],
    ["anos", "2025"],
    ["chave", "privada"],
    ["pagina", "-5"],
    ["porPagina", "999"],
  ]);
  const result = listing(request, ["anos"]);

  expect(result.getAll("anos")).toEqual(["2024", "2025"]);
  expect([...result.keys()]).toEqual(["anos", "anos", "pagina", "porPagina"]);
  expect(result.get("pagina")).toBe("1");
  expect(result.get("porPagina")).toBe("18");
  expect(pageCount({ total: 19, pageSize: 18 })).toBe(2);
});

test("notebook links stay local and attachments use web protocols", () => {
  expect(localHref("/questoes/item")).toBe("/questoes/item");
  expect(localHref("//outra.test")).toBeUndefined();
  expect(localHref("/\t/outra.test")).toBeUndefined();
  expect(localHref("/\\outra.test")).toBeUndefined();
  expect(attachment("https://example.org/prova.pdf")).toBe(
    "https://example.org/prova.pdf",
  );
  expect(attachment("javascript:alert(1)")).toBeUndefined();
});
