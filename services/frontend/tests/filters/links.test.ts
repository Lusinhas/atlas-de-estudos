import { expect, test } from "bun:test";
import {
  appliedFilters,
  choose,
  cleared,
  type Facet,
  values,
  without,
} from "~/ui/filters";

const area: Facet = {
  name: "area",
  label: "Área",
  options: [
    { value: "matematica", label: "Matemática", count: 4 },
    { value: "linguagens", label: "Linguagens", count: 2 },
  ],
};
const boards: Facet = {
  name: "instituicoes",
  label: "Instituição",
  multiple: true,
  options: [
    { value: "enem", label: "Enem" },
    { value: "fuvest", label: "Fuvest" },
  ],
};

function page(search: string) {
  return new URL(`https://atlas.test/aulas${search}`);
}

test("monta cada opção com a consulta inteira e sem a página atual", () => {
  const url = page("?busca=funcao&formato=base&pagina=3");

  expect(choose(url, area, "matematica")).toBe(
    "/aulas?busca=funcao&formato=base&area=matematica",
  );
  expect(choose(page("?area=linguagens&ordem=recentes"), area, "")).toBe(
    "/aulas?ordem=recentes",
  );
});

test("alterna os valores de um filtro múltiplo", () => {
  const url = page("?instituicoes=enem");

  expect(choose(url, boards, "fuvest")).toBe(
    "/aulas?instituicoes=enem&instituicoes=fuvest",
  );
  expect(choose(url, boards, "enem")).toBe("/aulas");
  expect(values(page("?instituicoes=enem,fuvest"), "instituicoes")).toEqual([
    "enem",
    "fuvest",
  ]);
});

test("descreve os filtros aplicados com o endereço que remove cada um", () => {
  const url = page("?area=matematica&instituicoes=enem&instituicoes=fuvest");
  const applied = appliedFilters(url, [area, boards]);

  expect(applied.map(({ label, value }) => `${label}: ${value}`)).toEqual([
    "Área: Matemática",
    "Instituição: Enem",
    "Instituição: Fuvest",
  ]);
  expect(applied[1].href).toBe("/aulas?area=matematica&instituicoes=fuvest");
  expect(without(url, "instituicoes")).toBe("/aulas?area=matematica");
});

test("limpa a busca e os filtros conhecidos e mantém o resto da consulta", () => {
  const url = page("?busca=x&area=matematica&ordem=recentes&pagina=2");

  expect(cleared(url, ["area"])).toBe("/aulas?ordem=recentes");
  expect(cleared(url, ["area"], ["busca"])).toBe("/aulas?busca=x&ordem=recentes");
});
