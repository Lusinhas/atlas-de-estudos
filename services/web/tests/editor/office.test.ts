import { expect, test } from "bun:test";
import { intercept } from "../render/requests";
import { renderRoute } from "../render/route";
import { identity, route, signed } from "./index";

test("the overview has only one directory and retains protected account actions", async () => {
  const fetcher = intercept(async () => Response.json(identity));

  try {
    const html = await renderRoute(route, "/admin", signed);
    const groups = [...html.matchAll(/<ul class="desk\w+"[^>]*>(.*?)<\/ul>/gs)];
    const destinations = groups.map(([, links = ""]) =>
      [...links.matchAll(/href="\/admin\/([^"]+)"/g)].map(([, slug]) => slug),
    );

    expect(html).toContain('class="deskDirectory"');
    expect(destinations).toEqual([
      ["aulas", "questoes", "redacoes", "provas"],
      ["instituicoes", "acervo", "importar", "auditoria"],
    ]);
    expect(html).not.toContain('class="deskTabs"');
    expect(html).toContain('class="disclosure deskAccount"');
    expect(html).toContain("<small>Conta editorial</small><strong>revisora</strong>");
    expect(html).toContain('aria-describedby="account-length"');
    expect(html).toContain("Sair da sessão");
    expect(html).toMatch(/<form[^>]*method="post"[^>]*><fieldset[^>]*disabled/);
  } finally {
    fetcher.mockRestore();
  }
});

test("package import and export use independent controls", async () => {
  const fetcher = intercept(async () => Response.json(identity));

  try {
    const html = await renderRoute(route, "/admin/importar", signed);
    const forms = html.match(/<form\b[^>]*>[\s\S]*?<\/form>/g) ?? [];

    expect(forms).toHaveLength(1);
    expect(forms[0]).toContain('type="file"');
    expect(forms[0]).not.toContain("Exportar acervo");
    expect(html).toContain('class="archiveExport"');
    expect(html).toContain("Preparar exportação");
    expect(html).not.toContain('href="/api/admin/export"');
    expect(forms[0]).toContain('multiple=""');
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(html).not.toContain('class="disclosure deskAccount"');
  } finally {
    fetcher.mockRestore();
  }
});
