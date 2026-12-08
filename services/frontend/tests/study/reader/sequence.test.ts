import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Reading } from "~/features/reading/publication";
import { Sequence } from "~/features/reading/sequence";
import { Page } from "~/features/study/screen";

const lesson = {
  id: "mapa",
  slug: "mapa",
  urlSlug: "mapa",
  title: "Interpretar um mapa",
  courseSlug: "geografia",
  readingMinutes: 4,
};

function view(data: Reading, strategy = false, quick = false) {
  return renderToStaticMarkup(createElement(Sequence, { data, strategy, quick }));
}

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

test("a unidade preserva sua introdução, aula atual, progresso e destinos", () => {
  const unit = {
    title: "Cartografia",
    opening: ["Observe a legenda."],
    terms: [],
    lessons: [
      { slug: "mapa", title: lesson.title },
      { slug: "escala", title: "Comparar escalas" },
    ],
  };
  const data = {
    lesson,
    previous: { ...lesson, id: "legenda", slug: "legenda", urlSlug: "legenda" },
    next: { ...lesson, id: "escala", slug: "escala", urlSlug: "escala" },
    study: { coursePosition: 2, courseTotal: 4, unit },
  };
  const card = view(data);
  expect(card).toMatch(/<details(?:\s|>)/u);
  expect(card).toContain("Observe a legenda.");
  expect(card).toContain("Aula 2 de 4");
  expect(card).toContain('href="/aulas/geografia/mapa" aria-current="page"');
  expect(card).toContain('href="/aulas/geografia/legenda"');
  expect(card).toContain('href="/aulas/geografia/escala"');
  const later = view({ ...data, lesson: data.next });
  expect(later).toContain("Abertura da unidade");
  expect(later).toContain('href="/aulas/geografia/mapa"');
  const quick = view(data, false, true);
  expect(quick).not.toContain("<details>");
  expect(quick).toContain("Aula anterior");
  expect(quick).toContain("Próxima aula");
});

test("cada linha da sequência tem ícone, texto e a mesma seta", () => {
  const data = {
    lesson,
    next: {
      ...lesson,
      id: "escala",
      slug: "escala",
      urlSlug: "escala",
      title: "Comparar escalas",
      subtitle: "Duas escalas no mesmo mapa.",
    },
    study: {},
  };
  const card = view(data);
  const rows = card.match(/<a class="st-row st-step"/g) ?? [];
  const cues = card.match(
    /<span class="st-cue" aria-hidden="true"><svg[^>]*data-glyph="next"/g,
  );

  expect(rows).toHaveLength(2);
  expect(cues).toHaveLength(2);
  expect(card).toContain(
    "<small>Próxima aula</small><strong>Comparar escalas</strong>",
  );
  expect(card).toContain(
    '<span class="st-step-detail">Duas escalas no mesmo mapa.</span>',
  );
  expect(card).not.toContain("data-action");
});
