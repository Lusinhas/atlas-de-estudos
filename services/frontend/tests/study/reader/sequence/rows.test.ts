import { expect, test } from "bun:test";
import { lesson, view } from "./fixture";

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
