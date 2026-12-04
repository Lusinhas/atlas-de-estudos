import { expect, test } from "bun:test";

import { AreaFilters } from "../../src/pages/learn/library/areas";
import { renderRoute } from "../render/route";

test("area cards retain the query, reset paging and toggle the current filter", async () => {
  const url = "/aulas?busca=energia&area=natureza&pagina=2";
  const html = await renderRoute({ path: "/aulas", Component: AreaFilters }, url);

  expect(html.match(/class="areaCard/g)).toHaveLength(4);
  expect(html.match(/class="areaArt"><img/g)).toHaveLength(4);
  expect(html).toContain('href="/aulas?busca=energia&amp;area=humanas"');
  expect(html).toMatch(/aria-current="true"[^>]*href="\/aulas\?busca=energia"/);
  expect(html).not.toContain("pagina=2");
});
