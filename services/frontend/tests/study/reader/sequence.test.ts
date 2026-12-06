import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Sequence } from "~/features/reading/layout/sequence";
import type { Reading } from "~/features/reading/publication";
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
});

test("uma unidade antiga sem lista de aulas mantém o retorno ao curso", () => {
  const html = renderToStaticMarkup(
    createElement(Page, {
      url: "https://atlas.test/aulas/geografia/mapa",
      data: { lesson, study: { unit: { title: "Cartografia" } } },
    }),
  );
  expect(html).toContain('href="/aulas/geografia"');
  expect(html).toContain("Início da sequência");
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
    previous: { ...lesson, urlSlug: "legenda" },
    next: { ...lesson, urlSlug: "escala" },
    study: { coursePosition: 2, courseTotal: 4, unit },
  };
  const card = view(data);
  expect(card).toContain("<details>");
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
