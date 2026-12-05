import { expect, test } from "bun:test";
import { apiPath } from "../src";

test("preserva identificadores e converte os filtros repetidos de leitura", () => {
  const original = "/api/questoes/q%2D1?caderno=ex&anos=2023&anos=2024";
  const expected = "/api/questions/q%2D1?examId=ex&years=2023&years=2024";

  expect(apiPath(original)).toBe(expected);
  expect(apiPath("/api/aulas/matematica/juros?curso=matematica&area=matematica")).toBe(
    "/api/lessons/matematica/juros?course=matematica&areas=matematica",
  );
  expect(apiPath("/api/questoes?ordem=antigas&comResolucao=1&porPagina=10")).toBe(
    "/api/questions?sort=oldest&hasSolution=true&pageSize=10",
  );
});

test("mantém parâmetros canônicos e não normaliza cursores já serializados", () => {
  const canonical = "/api/sync/pull?vaultId=X&cursor=a%2Bb%3D";

  expect(apiPath(canonical)).toBe(canonical);
  expect(apiPath("/api/busca?busca=antiga&search=nova&limite=3")).toBe(
    "/api/search?search=nova&limit=3",
  );
  expect(apiPath("/api/admin/audit?pagina=1&porPagina=20")).toBe(
    "/api/admin/audit?page=1&pageSize=20",
  );
});

test("troca os grupos de sincronização e preserva o nome da mídia", () => {
  expect(apiPath("/api/cofres/aparelhos/id-1?cofreId=secret")).toBe(
    "/api/vaults/devices/id-1?vaultId=secret",
  );
  expect(apiPath("/api/sincronizacao/receber?limite=40&cursor=A%2BB")).toBe(
    "/api/sync/pull?limit=40&cursor=A%2BB",
  );
  expect(apiPath("/api/acervo/midia/a%20b.svg?area=123")).toBe(
    "/api/assets/media/a%20b.svg?area=123",
  );
});

test("aceita apenas caminhos locais da API", () => {
  for (const path of [
    "/",
    "//fora.invalid/api",
    "/api//questions",
    "/api/%",
    "/api/#",
  ]) {
    expect(() => apiPath(path)).toThrow(TypeError);
  }
});
