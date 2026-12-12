import { expect, test } from "bun:test";
import { createElement } from "react";
import { render } from "./fixture";

test("abre cada filtro num menu de links e dispensa o botão de busca", () => {
  const html = render("?busca=funcao");

  expect(html).toContain('name="busca"');
  expect(html).toContain('value="funcao"');
  expect(html).not.toContain('type="submit" class="button primary">Buscar');
  expect(html).toContain('popoverTarget="aulas-area"');
  expect(html).toContain('href="/aulas?busca=funcao&amp;area=matematica"');
  expect(html).toContain('data-clear="active"');
});

test("mostra o valor escolhido, o botão de remover e a escolha marcada", () => {
  const html = render("?area=matematica");

  expect(html).toContain("Área: <strong>Matemática</strong>");
  expect(html).toContain('aria-label="Remover filtro Área"');
  expect(html).toMatch(/aria-current="true"[^>]*><svg[\s\S]*?Matemática/);
  expect(html).toContain('name="area" checked="" value="matematica"');
  expect(html).toContain("Filtros (1)");
});

test("oferece busca nas listas longas e reúne os filtros extras", () => {
  const html = render("", { more: createElement("span", null, "extra") });

  expect(html).toContain('placeholder="Buscar disciplina"');
  expect(html).toContain("Mais filtros");
  expect(html).toContain('data-more=""');
  expect(html).toContain('data-clear="empty"');
  expect(html).toContain("extra");
});

test("guarda o total só para o anúncio e separa a ação de limpar", () => {
  const html = render("?area=matematica&curso=disciplina-1", { total: "12 aulas" });

  expect(html).toContain('<span hidden="" data-filter-total="true">12 aulas</span>');
  expect(html).toMatch(/class="button quiet filters-clear"[^>]*data-clear="active"/);
  expect(html).toMatch(/data-filter-reset="true" data-filter-key="clear"/);
  expect(html).toMatch(/class="chip filters-reset"[^>]*data-clear="active"/);
});

test("preserva os parâmetros pedidos no envio sem script", () => {
  const html = render("?visao=lista&area=matematica", { keep: ["visao"] });

  expect(html).toContain('type="hidden" name="visao" value="lista"');
  expect(html).toContain('href="/aulas?visao=lista"');
});

test("dispensa a folha numa barra só de busca e mantém a limpeza da busca", () => {
  const html = render("?busca=modelo", { facets: [] });

  expect(html).not.toContain("filters-sheet");
  expect(html).not.toContain("Filtros (");
  expect(html).toMatch(/class="chip filters-reset"[^>]*href="\/aulas"/);
});

test("com um só filtro escolhido, o × do filtro basta e Limpar filtros some", () => {
  const single = render("?area=matematica");
  const values = render("?curso=disciplina-1&curso=disciplina-2");
  const extra = render("?ordem=antigas");
  const typed = render("?busca=funcao&area=matematica");

  expect(single).toContain('aria-label="Remover filtro Área"');
  expect(single).toMatch(/filters-clear" href="\/aulas" data-clear="repeated"/);
  expect(single).not.toContain("filters-reset");
  expect(values).toContain('data-clear="repeated"');
  expect(values).toMatch(/class="chip filters-reset"[^>]*href="\/aulas"/);
  expect(extra).toMatch(/class="button quiet filters-clear"[^>]*data-clear="active"/);
  expect(extra).not.toContain("filters-reset");
  expect(typed).toMatch(/filters-clear" href="\/aulas" data-clear="active"/);
  expect(typed).toMatch(/class="chip filters-reset"[^>]*href="\/aulas"/);
});
