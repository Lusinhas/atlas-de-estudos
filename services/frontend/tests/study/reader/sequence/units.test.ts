import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Page } from "~/features/study/screen";
import { lesson, view } from "./fixture";

test("a estratégia isolada tem um único destino, com o nome da coleção", () => {
  const card = view({ lesson, study: {} }, true);
  expect(card.match(/<a /g)).toHaveLength(1);
  expect(card.match(/Estratégias de prova/g)).toHaveLength(1);
  expect(card).toContain('href="/treinos/estrategias"');
  expect(card).toContain("Todas as estratégias de prova");
  expect(card).toContain('aria-label="Sequência de estudo"');
});

test("uma unidade antiga sem lista de aulas mantém o retorno ao curso", () => {
  const html = renderToStaticMarkup(
    createElement(Page, {
      url: "https://atlas.test/aulas/geografia/mapa",
      data: { lesson, study: { unit: { title: "Cartografia" } } },
    }),
  );
  expect(html).toContain('href="/aulas/geografia"');
  expect(html).toContain("Todas as aulas do curso");
});

test("a unidade usa a rota da aula e não cria links para referências sem destino", () => {
  const unit = {
    title: "Cartografia",
    opening: ["Observe a legenda."],
    terms: [],
    lessons: [
      { urlSlug: "escala cartográfica", title: "Comparar escalas" },
      { title: "Sem endereço" },
      "mapa",
    ],
  };
  const card = view({ lesson, study: { unit } });
  expect(card).toContain("Abertura da unidade");
  expect(card).toContain('href="/aulas/geografia/escala%20cartogr%C3%A1fica"');

  const incomplete = { ...unit, lessons: [unit.lessons[1], "mapa"] };
  const incompleteCard = view({ lesson, study: { unit: incomplete } });
  expect(incompleteCard).not.toContain("/undefined");
  expect(incompleteCard).not.toContain("Sem endereço");
  expect(incompleteCard).toContain("Observe a legenda.");
  expect(incompleteCard).toContain('href="/aulas/geografia/mapa" aria-current="page"');
});
