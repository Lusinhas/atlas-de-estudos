import { expect, test } from "bun:test";
import { courses, data, render } from "./fixture";

test("a área vira o primeiro filtro da barra e os formatos usam nomes claros", () => {
  const html = render("?area=matematica");

  expect(html).toContain('data-filter-bar="aulas"');
  expect(html.indexOf('popoverTarget="aulas-area"')).toBeLessThan(
    html.indexOf('popoverTarget="aulas-curso"'),
  );
  expect(html).toContain("Área: <strong>Matemática</strong>");
  expect(html).toContain('aria-label="Remover filtro Área"');
  expect(html).toContain(">Aulas<");
  expect(html).not.toContain("Aula base");
  expect(html).not.toContain('class="strip');
});

test("a busca mostra aulas em linhas com o curso em etiqueta quando a lista mistura cursos", () => {
  const lesson = (id: string, course: (typeof courses)[number], minutes: number) => ({
    id,
    slug: id,
    urlSlug: id,
    title: `Aula ${id}`,
    readingMinutes: minutes,
    course,
  });
  const found = {
    ...data,
    items: [lesson("escala", courses[0], 4), lesson("forca", courses[1], 0)],
    total: 2,
  };
  const html = render("?busca=a", found);

  expect(html).toContain("Resultados para “a”");
  expect(html).toContain('<ul class="pr-list st-rows" aria-label="Aulas encontradas">');
  expect(html).toContain('<span class="tag st-course-tag">');
  expect(html).toContain('data-variant="glyph"');
  expect(html).toContain('<time dateTime="PT4M">4\u00a0min</time>');
  expect(html).not.toContain("Ler aula");
  expect(html).not.toContain('class="sheet st-card"');
});

test("uma chave herdada no parâmetro de área equivale a uma área desconhecida", () => {
  const unknown = render("?area=desconhecida");

  expect(unknown).toContain('data-scene="stack"');
  expect(unknown).toContain("<h3>Nenhum curso encontrado</h3>");
  expect(unknown).toContain("Escolha outra área ou veja todas as áreas.");

  for (const key of ["constructor", "__proto__", "toString", "hasOwnProperty"]) {
    expect(render(`?area=${key}`)).toBe(unknown);
  }
});
