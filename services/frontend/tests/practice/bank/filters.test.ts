import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { appliedFilters, Chips } from "~/ui/practice";

const url = new URL(
  "https://atlas.example/questoes?busca=raz%C3%A3o&instituicoes=a,b&anos=2026&pagina=3",
);
const facets = [
  { name: "busca", label: "Busca" },
  {
    name: "instituicoes",
    label: "Banca",
    options: [
      { value: "a", label: "Fuvest" },
      { value: "b", label: "Unicamp" },
    ],
  },
  { name: "anos", label: "Ano" },
];

test("each applied filter becomes a chip that removes only its own value", () => {
  const applied = appliedFilters(url, facets);

  expect(applied.map(({ label, value }) => `${label}: ${value}`)).toEqual([
    "Busca: razão",
    "Banca: Fuvest",
    "Banca: Unicamp",
    "Ano: 2026",
  ]);
  expect(applied[1].href).toBe("/questoes?busca=raz%C3%A3o&anos=2026&instituicoes=b");
  expect(applied[3].href).toBe("/questoes?busca=raz%C3%A3o&instituicoes=a%2Cb");
});

test("the chips list names the removal of each filter and disappears when empty", () => {
  const html = renderToStaticMarkup(Chips({ items: appliedFilters(url, facets) }));

  expect(html).toContain('aria-label="Filtros aplicados"');
  expect(html).toContain('aria-label="Remover filtro Banca: Unicamp"');
  expect(Chips({ items: [] })).toBeNull();
});
