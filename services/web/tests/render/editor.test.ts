import { expect, test } from "bun:test";

import Desk, { loader } from "../../src/pages/editor/desk";
import { intercept } from "./requests";
import { renderRoute } from "./route";

test("a signed-in editor opens a lesson with its saved Markdown", async () => {
  const session = "atlas_admin_session=test-fixture";
  const fetcher = intercept(async (input, init) => {
    expect(new Headers(init?.headers).get("cookie")).toBe(session);

    const url = new URL(String(input), "https://atlas.test");

    if (url.pathname.endsWith("/me")) {
      return Response.json({ admin: { username: "revisora" } });
    }

    if (url.pathname.endsWith("/lessons")) {
      return Response.json({ items: [], total: 0, page: 1, pageSize: 20 });
    }

    expect(url.pathname).toBe("/api/admin/lessons/edicao");

    return Response.json({
      lesson: {
        title: "Aulas abertas",
        moduleId: "modulo-leitura",
        content: [{ type: "heading", level: 2, text: "Apresentação" }],
      },
    });
  });

  try {
    const html = await renderRoute(
      { path: "/admin", Component: Desk, loader },
      "/admin?secao=aulas&id=edicao",
      { headers: { Cookie: session } },
    );

    expect(html).toContain('value="Aulas abertas"');
    expect(html).toContain("## Apresentação");
    expect(html).toContain("Salvar registro");
    expect(html).not.toContain('class="disclosure deskAccount"');
    expect(html).not.toContain("novaSenha");
    expect(html).toContain("Identificador do registro");
    expect(html).not.toContain(session);
  } finally {
    fetcher.mockRestore();
  }
});

test("credentials cannot be submitted before the login form is hydrated", async () => {
  const fetcher = intercept(async () => new Response(null, { status: 401 }));

  try {
    const html = await renderRoute(
      { path: "/admin", Component: Desk, loader },
      "/admin",
    );

    expectProtectedForm(html, "senha");
  } finally {
    fetcher.mockRestore();
  }
});

function expectProtectedForm(html: string, field: string) {
  const forms = html.match(/<form\b[^>]*>[\s\S]*?<\/form>/g) ?? [];
  const form = forms.find((item) => item.includes(`name="${field}"`));

  expect(form).toBeDefined();
  expect(form).toMatch(/<form[^>]*method="post"[^>]*><fieldset[^>]*disabled/);
  expect(form).toContain('type="password"');
  expect(form).toContain("<noscript>");
}
