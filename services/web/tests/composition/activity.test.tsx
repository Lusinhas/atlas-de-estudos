import { expect, test } from "bun:test";
import Activity, { loader } from "../../src/pages/writing/activity";
import {
  activityKey,
  activityPath,
  adaptedOriginal,
  matchesActivity,
} from "../../src/pages/writing/activity/catalog";
import Prompts from "../../src/pages/writing/prompts/screen";
import { renderRoute } from "../render";

test("a convocação é uma atividade autoral com duas leituras, três alíneas e rascunho próprio", async () => {
  const html = await renderRoute(
    { path: activityPath, loader, Component: Activity },
    activityPath,
  );

  expect(html).toContain("Atividade adaptada pelo Atlas");
  expect(html.match(/data-material="true"/gu)).toHaveLength(2);
  expect(html).toContain("<dt>c</dt>");
  expect(html).toContain('id="rascunho"');
  expect(activityKey).toBe("oficina--convocacao-comunitaria");
  expect(html).not.toContain("Abrir proposta original");
  expect(matchesActivity("convocação comunitária")).toBe(true);
  expect(matchesActivity("reunião de moradores")).toBe(true);
  expect(matchesActivity("futebol")).toBe(false);
  expect(adaptedOriginal("/redacoes/6bfaff10-7cc3-53a9-a1e8-373ee13baa85")).toBe(true);
  expect(adaptedOriginal(activityPath)).toBe(false);
});

test("a oficina inclui a atividade apenas entre resultados compatíveis", async () => {
  const path = "/redacoes";
  const loader = () => ({
    prompts: { items: [], total: 0, page: 1, pageSize: 18 },
    counts: { prompts: 193, models: 5, repertoires: 7 },
    institutions: [],
  });
  const route = { path, loader, Component: Prompts };
  const search = `${path}?busca=convoca%C3%A7%C3%A3o`;
  const matched = await renderRoute(route, search);

  expect(matched).toContain("193 propostas");
  expect(matched).toContain("Atividade adaptada pelo Atlas");
  expect(matched.indexOf(activityPath)).toBeGreaterThan(
    matched.indexOf('aria-label="Resultados da busca"'),
  );
  expect(matched).not.toContain("Nenhum resultado nesta seleção");

  for (const url of [path, `${search}&anos=2027`, `${search}&pagina=2`]) {
    expect(await renderRoute(route, url)).not.toContain(activityPath);
  }
});
