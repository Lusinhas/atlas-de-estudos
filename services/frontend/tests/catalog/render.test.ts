import { expect, test } from "bun:test";
import { documentResponse } from "~/application/server/render";

const origin = "https://atlas.test";

function document(path: string, data: unknown) {
  const page = {
    url: new URL(path, origin).href,
    title: "Atlas",
    status: 200,
    student: { restricted: true, id: "leitor", editorial: false },
    data,
  };

  return documentResponse(page, "GET");
}

test("entrega os resultados em HTML uma única vez e mantém privada a resposta", async () => {
  const model = {
    id: "modelo",
    board: "Banca",
    title: "Título do trabalho",
    slug: "trabalho",
    comments: [{ focus: "Conclusão", text: "Comentário reservado à leitura" }],
  };
  const listing = { items: [model], total: 1, page: 1, pageSize: 18 };
  const counts = { prompts: 0, models: 1, repertoires: 0 };
  const response = document("/redacoes/modelos", { listing, library: { counts } });
  const html = await response.text();

  expect(html).toContain('href="/redacoes/modelos/trabalho"');
  expect(html.match(/Título do trabalho/g)).toHaveLength(1);
  expect(html).not.toContain(model.comments[0].text);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(response.headers.get("vary")).toBe("Cookie");
});

test("preserva o contexto da prova no link da questão sem duplicar o enunciado", async () => {
  const exam = { id: "caderno", institution: { shortName: "Banca" }, year: 2026 };
  const item = { id: "questao", number: 1, statementPreview: "Calcule a razão." };
  const questions = { items: [item], total: 1, page: 1, pageSize: 30 };
  const html = await document("/provas/banca/2026", { exam, questions }).text();

  expect(html).toContain('href="/questoes/questao?caderno=caderno"');
  expect(html.match(/Calcule a razão/g)).toHaveLength(1);
});

test("limita a navegação da biblioteca e preserva filtros, vizinhos e extremos", async () => {
  const result = { items: [], facets: { courses: [], kinds: [], areas: [] } };
  const data = { ...result, total: 120_000, pageSize: 24, page: 450 };

  const html = await document("/aulas?curso=arte&pagina=450", data).text();
  const nav = html.match(/<nav [^>]*aria-label="Paginação"[^>]*>(.*?)<\/nav>/s)?.[1];

  expect(nav).toBeDefined();
  const links = Array.from(nav?.matchAll(/href="([^"]+)"/g) ?? [], (link) => link[1]);
  expect(links).toEqual(
    [1, 449, 450, 451, 5000].map((n) => `/aulas?curso=arte&amp;pagina=${n}`),
  );
  expect(nav).toContain('aria-current="page" aria-label="Página 450 de 5000"');
});
