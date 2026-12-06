import { expect, test } from "bun:test";
import { screens } from "~/appearance/visual/cases";
import { casesFor } from "./index";

const full = casesFor();

test("inventaria rotas públicas equivalentes com nomes e regiões únicos", () => {
  const expected = Object.entries(screens)
    .filter(([name]) => name !== "ausente" && name !== "equipe")
    .map(([, path]) => path);

  expect(full.map(({ path }) => path)).toEqual(expected);
  expect(new Set(expected).size).toBe(full.length);

  for (const { regions } of full) {
    expect(regions.length).toBeGreaterThan(0);
    expect(new Set(regions.map(({ name }) => name)).size).toBe(regions.length);
    expect(new Set(regions.map(({ selector }) => selector)).size).toBe(regions.length);
  }
});

test("confere o inventário completo das lições, provas, questões e oficina", () => {
  const regions = Object.fromEntries(
    full.map((entry) => [entry.name, entry.regions.map((region) => region.name)]),
  );
  expect(regions.curso).toEqual(["etapas", "objetivo", "primeira-etapa", "titulo"]);
  expect(regions.leitura).toEqual(["titulo-capitulo", "orientacao", "titulo"]);
  expect(regions.exemplos).toContain("primeiro-item");
  expect(regions.provas).toContain("banca-padrao");
  expect(regions.provas).toContain("todos-os-cadernos");
  expect(regions.questao).toContain("secao");
  expect(regions.repertorios).toContain("primeiro-repertorio");
  expect(regions.oficina).toEqual(["titulo", "secao"]);
});
