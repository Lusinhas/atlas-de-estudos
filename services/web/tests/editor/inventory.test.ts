import { expect, test } from "bun:test";
import { RouterContextProvider } from "react-router";

import { editorSession } from "../../src/pages/editor/resources/session";
import { intercept } from "../render/requests";
import { renderRoute } from "../render/route";
import { identity, route, signed } from "./index";

test("editions display meaningful descriptions and keep ids within editor links", async () => {
  const id = "4fd2a269-2d9b-5e74-8c38-7e2ea4ea300f";
  const paths: string[] = [];
  const fetcher = intercept(async (input) => {
    const url = new URL(String(input), "https://atlas.test");
    paths.push(url.pathname);

    if (url.pathname.endsWith("/me")) {
      return Response.json(identity);
    }

    expect(url.searchParams.get("busca")).toBe(id);

    return Response.json({
      items: [
        {
          id,
          year: 2027,
          institution: { shortName: "Fuvest" },
          title: "Conhecimentos gerais",
          booklet: "V1",
          questionCount: 80,
        },
      ],
      total: 1,
      page: 1,
      pageSize: 20,
    });
  });

  try {
    const html = await renderRoute(route, `/admin/provas?busca=${id}`, signed);

    expect(html).toContain("Fuvest · 2027");
    expect(html).toContain("Conhecimentos gerais");
    expect(html).toContain("80 questões");
    expect(html).toMatch(
      /Registros editoriais"[\s\S]*?<\/ul><div class="deskResultFooter"><p class="deskCount" role="status">1 registro<\/p>/,
    );
    expect(html).toContain(`href="/admin/provas?id=${id}"`);
    expect(html.replace(/<[^>]*>/g, "")).not.toContain(id);
    expect(paths.sort()).toEqual(["/api/admin/exams", "/api/admin/me"]);
    expect(html).not.toContain('class="disclosure deskAccount"');
  } finally {
    fetcher.mockRestore();
  }
});

test("the audit count follows matches or their empty state, ahead of pagination", async () => {
  for (const total of [0, 23]) {
    const items = total ? [{ id: "evento", action: "login" }] : [];
    const fetcher = intercept(async (input) =>
      Response.json(
        String(input).endsWith("/me")
          ? identity
          : { items, total, page: 1, pageSize: 20 },
      ),
    );

    try {
      const html = await renderRoute(route, "/admin/auditoria?busca=login", signed);
      const list = total ? 'aria-label="Alterações registradas"' : "Nenhuma alteração";
      const count = html.indexOf(`role="status">${total} registros</p>`);

      expect(html.indexOf(list)).toBeGreaterThan(html.indexOf("Pesquisar registros"));
      expect(count).toBeGreaterThan(html.indexOf(list));

      if (total) {
        expect(html.indexOf('aria-label="Paginação"')).toBeGreaterThan(count);
        expect(html).toContain("busca=login&amp;pagina=2");
        expect(html).not.toContain("pagerStatus");
        expect(html).toContain('</p><nav class="pager" aria-label="Paginação">');
      } else {
        expect(html).not.toContain('aria-label="Paginação"');
      }
    } finally {
      fetcher.mockRestore();
    }
  }
});

test("the session is verified once within one authenticated request", async () => {
  const context = new RouterContextProvider();
  const request = new Request("https://atlas.test/admin", signed);
  const fetcher = intercept(async () => Response.json(identity));

  try {
    await Promise.all([
      editorSession(request, context),
      editorSession(request, context),
    ]);
    expect(fetcher).toHaveBeenCalledTimes(1);
  } finally {
    fetcher.mockRestore();
  }
});

test("signed-out visitors produce no protected inventory calls", async () => {
  const fetcher = intercept(async () => new Response(null, { status: 401 }));

  try {
    const html = await renderRoute(route, "/admin/provas");
    expect(html).toContain("Acesso da equipe");
    expect(fetcher).not.toHaveBeenCalled();
  } finally {
    fetcher.mockRestore();
  }
});
