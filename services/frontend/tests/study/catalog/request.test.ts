import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Library } from "~/features/study/catalog";
import { endpoint, loadPage, matches, updated } from "~/features/study/routing";

const address = (path: string) => new URL(path, "https://atlas.test");

describe("pesquisa no catálogo", () => {
  test("envia os parâmetros da página pelo contrato público da API", () => {
    const url = address(
      "/aulas?busca=raízes&curso=matematica&area=matematica&pagina=2",
    );

    expect(endpoint(url)).toBe(
      "/api/lessons?search=ra%C3%ADzes&course=matematica&areas=matematica&page=2",
    );
    expect(updated(url, "area", null)).toBe(
      "/aulas?busca=ra%C3%ADzes&curso=matematica",
    );
  });

  test("preserva o formato dos links antigos e usa o nome atual na paginação", () => {
    for (const kind of ["advanced", "base", "exam", "extension", "sub", "unit"]) {
      const legacy = address(`/aulas?tipos=${kind}`);
      expect(endpoint(legacy)).toBe(`/api/lessons?kinds=${kind}`);
      expect(updated(legacy, "pagina", "2")).toBe(`/aulas?formato=${kind}&pagina=2`);
    }

    expect(endpoint(address("/aulas?tipos=base,exam"))).toBe(
      "/api/lessons?kinds=base%2Cexam",
    );
    expect(endpoint(address("/aulas?tipos=base&tipos=unit"))).toBe(
      "/api/lessons?kinds=base",
    );
  });

  test("dá preferência ao formato atual, inclusive quando o filtro foi limpo", () => {
    expect(endpoint(address("/aulas?tipos=base&formato=sub"))).toBe(
      "/api/lessons?kinds=sub",
    );
    expect(endpoint(address("/aulas?formato=&tipos=exam&curso=matematica"))).toBe(
      "/api/lessons?course=matematica",
    );
  });

  test("restaura o formato selecionado e os resultados ao abrir um link antigo", () => {
    const data = {
      items: [],
      total: 0,
      page: 1,
      pageSize: 24,
      facets: { areas: [], courses: [], kinds: [{ kind: "exam" }] },
    };
    const render = (url: URL) =>
      renderToStaticMarkup(createElement(Library, { url, data }));
    const legacy = render(address("/aulas?tipos=exam"));

    expect(legacy).toBe(render(address("/aulas?formato=exam")));
    expect(legacy).toContain("Formato: <strong>Problemas de prova</strong>");
    expect(legacy).toContain('name="formato" checked="" value="exam"');
    expect(legacy).not.toContain("tipos=");
    expect(legacy).toContain("<h3>Nenhuma aula encontrada</h3>");
    expect(legacy).toContain("Tente outro termo ou remova um filtro.");
    expect(render(address("/aulas?formato=&tipos=exam"))).toContain(
      "Cursos por disciplina",
    );
  });

  test("encaminha estratégias antigas e atuais ao mesmo material", () => {
    const canonical = address("/treinos/estrategias/o-que-o-comando-pede");
    const alias = address("/aulas/estrategias-de-prova/o-que-o-comando-pede");

    expect(endpoint(alias)).toBe(endpoint(canonical));
    expect(endpoint(alias)).toBe(
      "/api/strategies/estrategias-de-prova/o-que-o-comando-pede",
    );
  });

  test("preserva falha do acervo e recusa segmentos adicionais", async () => {
    expect(
      await loadPage(
        address("/aulas/desconhecido"),
        async () => new Response(null, { status: 404 }),
      ),
    ).toEqual({ status: 404 });
    expect(endpoint(address("/treinos/curso/inexistente"))).toBeNull();
    expect(matches("/treinos")).toBe(true);
    expect(matches("/treinos-surpresa")).toBe(false);
  });
});
