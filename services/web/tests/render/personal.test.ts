import { expect, test } from "bun:test";

import Devices, { headers as vaultHeaders } from "../../src/pages/personal/devices";
import Notebook, {
  headers as notebookHeaders,
} from "../../src/pages/personal/notebook";

import { renderRoute } from "./route";

test("new visitors can create a vault or connect an existing notebook", async () => {
  const path = "/sincronizar";
  const html = await renderRoute({ path, Component: Devices }, path);

  const heading = html.match(/<header class="sectionHead">[\s\S]*?<\/header>/)?.[0];

  expect(heading).toContain("Conectar seu caderno");
  expect(heading).toContain("Caderno neste aparelho");
  expect(heading).toContain('<span role="status">Sincronização desativada</span>');
  expect(html).toContain("Criar cofre de sincronização");
  expect(html).toContain("Conectar com a frase");
  expect(html).toMatch(/<form[^>]*method="post"/);
  expect(html).toMatch(/<fieldset[^>]*disabled/);
  expect(html).toMatch(/<textarea[^>]*autocomplete="off"/i);
  expect(html).not.toMatch(/<textarea[^>]*\bname=/);
  expect(html).toContain("<noscript>");
  expect(html).not.toContain("ATLAS1-");
  expect(vaultHeaders()["Cache-Control"]).toBe("private, no-store");
});

test("an empty notebook links to lessons and device synchronization", async () => {
  const path = "/caderno";
  const html = await renderRoute({ path, Component: Notebook }, path);

  expect(html).toContain('href="/aulas"');
  expect(html).toContain('href="/sincronizar"');
  expect(html).toContain("Comece seu caderno");
  expect(html).toContain('href="/questoes"');
  expect(html).not.toContain("Procurar no caderno");
  expect(html).not.toContain("Fila de revisão");
  expect(notebookHeaders()["Cache-Control"]).toBe("private, no-store");
});
