import { expect, test } from "bun:test";

import { Finder } from "../../src/shell/search";
import { renderRoute } from "../render";

test("the header serves a GET search form before JavaScript and hides suggestions", async () => {
  const html = await renderRoute(
    { path: "/busca", Component: Finder },
    "/busca?busca=mapa",
  );

  expect(html).toContain('action="/busca"');
  expect(html).toContain('method="get"');
  expect(html).toContain('role="combobox"');
  expect(html).toContain('aria-expanded="false"');
  expect(html).toContain('name="busca"');
  expect(html).toContain('value="mapa"');
  expect(html).toContain('data-open="false" inert=""');
  expect(html).toContain('aria-keyshortcuts="/ Control+k Meta+k"');
});
