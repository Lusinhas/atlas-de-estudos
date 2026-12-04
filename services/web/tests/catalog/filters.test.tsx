import { expect, test } from "bun:test";

import Questions from "../../src/pages/practice/questions/screen";
import { renderRoute } from "../render";

const facets = {
  institutions: [],
  years: [],
  subjects: [],
  phases: [{ value: "2º dia", count: 6 }],
  difficulties: [],
  kinds: [
    { kind: "discursiva", count: 2 },
    { kind: "redacao", count: 1 },
  ],
};

function screen(search: string) {
  return renderRoute(
    {
      path: "/questoes",
      Component: Questions,
      loader: () => ({ items: [], total: 0, page: 1, pageSize: 18, facets }),
    },
    `/questoes?${search}`,
  );
}

test("a retired writing-only question filter leads to the corresponding writing collection", async () => {
  const html = await screen("tipos=redacao&busca=poesia&anos=2027&instituicoes=unesp");

  expect(html).not.toContain('option value="redacao"');
  expect(html).not.toContain("em uso");
  expect(html).toContain("0 questões encontradas");
  expect(html).toContain(
    'href="/redacoes?busca=poesia&amp;instituicoes=unesp&amp;anos=2027"',
  );
});

test("mixed type filters keep the valid type selected and ordinary empty states", async () => {
  const html = await screen("tipos=redacao&tipos=discursiva,redacao");

  expect(html).toContain('option value="discursiva" selected=""');
  expect(html).toContain("1 em uso");
  expect(html).toContain("Nenhuma questão corresponde a esses filtros.");
  expect(html).not.toContain("propostas de redação na oficina");
});

test("a bookmarked phase remains selected alongside the current catalog facets", async () => {
  const phase = "2º Dia - Caderno 6 - Cinza – Reaplicação/PPL";
  const html = await screen(new URLSearchParams({ fases: phase }).toString());

  expect(html).toContain(`<option value="${phase}" selected="">${phase}</option>`);
  expect(html).toContain('<option value="2º dia">2º dia</option>');
  const options = html.match(/<select[^>]+name="fases"[^>]*>(.*?)<\/select>/u);
  expect(options?.[1]?.match(/selected=""/gu)).toHaveLength(1);
});
