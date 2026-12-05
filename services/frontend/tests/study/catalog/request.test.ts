import { describe, expect, test } from "bun:test";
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
