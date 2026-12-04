import { expect, test } from "bun:test";

import Models from "../../src/pages/writing/models/screen";
import { loader as promptLoader } from "../../src/pages/writing/prompts";
import Prompts from "../../src/pages/writing/prompts/screen";
import References from "../../src/pages/writing/references/screen";
import { renderRoute } from "../render";

const counted = { prompts: 193, models: 107, repertoires: 28 };
const empty = { items: [], total: 0, page: 1, pageCount: 0, pageSize: 18 };

test("the workshop links to the full catalogue of models and references", async () => {
  const path = "/redacoes";
  const counts = { ...counted, models: 0 };
  const loader = () => ({ prompts: empty, counts, institutions: [] });

  const html = await renderRoute({ path, loader, Component: Prompts }, path);

  expect(html).toContain("193 propostas");
  expect(html).toContain("Explorar 28 repertórios");
  expect(html).toContain('href="/redacoes/repertorios"');
  expect(html).not.toContain("Explorar 0 modelos");
});

test("published models without a search match still offer a filter reset", async () => {
  const path = "/redacoes/modelos";
  const loader = () => ({ models: empty, counts: counted });

  const html = await renderRoute(
    { path, loader, Component: Models },
    `${path}?busca=x`,
  );

  expect(html).toContain("Nenhum resultado nesta seleção.");
  expect(html).toContain("Limpar filtros");
  expect(html).not.toContain("Ainda não há modelos");
});

test("an unpublished collection presents its own empty state", async () => {
  const path = "/redacoes/repertorios";
  const counts = { ...counted, repertoires: 0 };
  const loader = () => ({ references: empty, counts });

  const html = await renderRoute({ path, loader, Component: References }, path);

  expect(html).toContain("Ainda não há repertórios publicados.");
  expect(html).not.toContain("Limpar filtros");
  expect(html).not.toContain('type="search"');
});

test("repertoire searches saved before the new route keep their term", async () => {
  const path = "/redacoes";
  const route = { path, loader: promptLoader, Component: Prompts };

  const response = await renderRoute(route, `${path}?repertorio=Paulo+Freire`).catch(
    (error: unknown) => error,
  );

  expect(response).toBeInstanceOf(Response);
  expect((response as Response).headers.get("Location")).toBe(
    "/redacoes/repertorios?busca=Paulo+Freire",
  );
});

test("a reference preserves its author, example context, limitations and source", async () => {
  const path = "/redacoes/repertorios";
  const source = "https://example.org/arquivo.pdf";
  const item = {
    id: "arquivo",
    name: "Acervo municipal",
    author: "Arquivo da cidade",
    idea: "Uma carta registra o cotidiano.",
    uses: [
      {
        eixo: "Memória",
        tema: "Vida na cidade",
        trecho: "O registro localiza a cena.",
      },
    ],
    limits: "Uma carta descreve uma experiência.",
    sourceUrl: source,
  };
  const references = { ...empty, items: [item], total: 1 };
  const loader = () => ({ references, counts: counted });

  const html = await renderRoute({ path, loader, Component: References }, path);

  expect(html).toContain(item.author);
  expect(html).toContain(
    '<li class="referenceExample"><small>Memória</small>' +
      "<h4>Vida na cidade</h4><p>O registro localiza a cena.</p></li>",
  );
  const end = html.indexOf('<footer class="referenceEnd">');

  expect(end).toBeGreaterThan(html.indexOf("<h4>Vida na cidade</h4>"));
  expect(html.indexOf(item.limits)).toBeGreaterThan(end);
  expect(html).toContain(`class="referenceSource" href="${source}"`);
});
