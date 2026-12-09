import { expect, test } from "bun:test";
import { crowded, head, render } from "./fixture";

test("a abertura mostra o ícone da seção e os totais da biblioteca", () => {
  const html = render("?area=matematica");
  const band = head(html);

  expect(band).not.toContain('class="eyebrow');
  expect(band).toContain('data-scene="stack"');
  expect(band).toContain(
    "<span><strong>2</strong> cursos</span><span><strong>3</strong> aulas</span>",
  );
  expect(band).toBe(head(render("")));
});

test("cada área vira uma prateleira de cartões de curso com o progresso em ilha", () => {
  const html = render("");

  expect(html).not.toContain("Explorar por área");
  expect(html).toContain('<section class="st-shelf"');
  expect(html).toContain(
    'Matemática</h2><span class="st-shelf-count"><b>1</b> curso</span>',
  );
  expect(html).toContain('<article class="sheet st-card">');
  expect(html).toContain('<a href="/aulas/matematica">Matemática</a></h3>');
  expect(html).toContain("Frações, proporções e probabilidade.");
  expect(html).toContain('<span class="meta st-card-counts">');
  expect(html).toContain("<b>2</b> etapas");
  expect(html).toContain("<b>2</b> aulas");
  expect(html).toContain('data-variant="glyph"');
  expect(html).toContain('data-island="course-progress"');
  expect(html).toContain('data-island-props="{&quot;slug&quot;:&quot;matematica&quot;');
  expect(html).not.toContain("Ver todos");
});

test("Ver todos aparece só quando a área tem mais cursos que a prateleira", () => {
  const html = render("", crowded());
  const scoped = render("?area=matematica", crowded());
  const cards = (markup: string) => markup.split('class="sheet st-card"').length - 1;

  expect(html).toContain(
    '<a class="button small st-more" href="/aulas?area=matematica">',
  );
  expect(html).toContain(
    'Ver todos<span class="visually-hidden"> os cursos de Matemática</span>',
  );
  expect(cards(html)).toBe(4);
  expect(scoped).not.toContain("Ver todos");
  expect(cards(scoped)).toBe(4);
});

test("as prateleiras informam o tamanho para ficar lado a lado quando cabem", () => {
  const small = render("");
  const three = render("", crowded(2));
  const four = render("", crowded());

  expect(small).toContain('<section class="st-shelf" data-size="1"');
  expect(small).not.toContain("Ver todos");
  expect(three).toContain('<section class="st-shelf" data-size="3"');
  expect(three).toContain('href="/aulas?area=matematica">Ver todos');
  expect(four).toContain('<section class="st-shelf" data-size="4"');
  expect(render("?area=matematica")).toContain('data-scoped="true"');
});
