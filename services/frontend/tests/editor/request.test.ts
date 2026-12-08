import { expect, spyOn, test } from "bun:test";
import worker from "~/application/server";
import { request } from "~/features/editor/session/request";
import { bindings } from "../worker/requests";

test("a escrita editorial usa a sessão local e recusa redirecionamentos", async () => {
  const transfer = spyOn(globalThis, "fetch").mockResolvedValue(Response.json({}));

  try {
    await request("lessons", "POST", crypto.randomUUID(), { title: "Rascunho" });
    const [url, options] = transfer.mock.calls[0];
    expect(url).toBe("/api/admin/lessons");
    expect(options).toMatchObject({
      credentials: "same-origin",
      mode: "same-origin",
      redirect: "error",
      referrerPolicy: "no-referrer",
      cache: "no-store",
    });
    expect(new Headers(options?.headers).has("X-CSRF-Token")).toBe(true);
  } finally {
    transfer.mockRestore();
  }
});

test("falhas de acesso editorial sem JSON preservam o status e o aviso em português", async () => {
  const transfer = spyOn(globalThis, "fetch").mockResolvedValue(
    new Response("Bad Gateway", { status: 502 }),
  );

  try {
    await expect(request("export/plan", "GET", "mock")).rejects.toMatchObject({
      status: 502,
      message: "Não foi possível concluir a ação.",
    });
  } finally {
    transfer.mockRestore();
  }
});

function team(status = 200) {
  const paths: string[] = [];
  const API = {
    async fetch(request: Request) {
      const path = new URL(request.url).pathname;
      paths.push(path);
      if (path === "/api/student/session") {
        return Response.json({
          authenticated: false,
          accessRequired: false,
          pendingMfa: false,
          registrationOpen: false,
          emailVerificationRequired: false,
          methods: [],
        });
      }

      if (path === "/api/admin/me") {
        return Response.json(
          { csrfToken: "mock", admin: { role: "admin" } },
          { status },
        );
      }

      return Response.json({ items: [], item: { number: 1, choices: [] } });
    },
  };
  return {
    paths,
    get: (path: string) =>
      worker.fetch(new Request(new URL(path, "https://atlas.test")), {
        ...bindings,
        API,
      }),
  };
}

test("o HTML editorial mantém a coleção, os campos da proposta e a busca de arquivos", async () => {
  const site = team();
  const essay = await site.get("/admin/redacoes?id=novo");
  const essayHtml = await essay.text();
  expect(essay.status).toBe(200);
  expect(essayHtml).toMatch(
    /<a href="\/admin\/redacoes"[^>]*>(?:<svg.*?<\/svg>)?Redações<\/a>/u,
  );
  expect(essayHtml).toMatch(/<a href="\/admin\/redacoes"[^>]*aria-current="page"/u);
  expect(essayHtml).toMatch(/<h1[^>]*>Novo registro<\/h1>/u);
  expect(essayHtml).toMatch(/<h2[^>]*>Identificação<\/h2>/u);
  expect(essayHtml).toMatch(/<button[^>]*type="submit"[^>]*>[\s\S]*?Criar registro/u);
  expect(essayHtml).toMatch(/name="title"[\s\S]*name="slug"[\s\S]*name="year"/u);
  expect(essayHtml).toMatch(
    /name="context"[\s\S]*<input\b(?=[^>]*name="sourceUrl")(?=[^>]*type="url")/u,
  );

  const assets = await site.get("/admin/arquivos?busca=mapa");
  const assetHtml = await assets.text();
  expect(assets.status).toBe(200);
  expect(assetHtml).toMatch(/action="\/admin\/arquivos"[\s\S]*name="busca"/u);
  expect(assetHtml).toContain('value="mapa"');
  expect(assetHtml).not.toContain('href="/admin/arquivos/novo"');
});

test("o caminho de edição e o parâmetro histórico abrem a mesma questão e suas pistas", async () => {
  const site = team();
  const id = "prova% 2/3";
  const escaped = encodeURIComponent(id);

  for (const path of [`/admin/questoes/${escaped}`, `/admin/questoes?id=${escaped}`]) {
    const response = await site.get(path);
    expect(response.status).toBe(200);
    expect(await response.text()).toContain(`href="/admin/questoes/${escaped}/pistas"`);
  }
  expect((await site.get(`/admin/questoes/${escaped}/pistas`)).status).toBe(200);
  expect(
    site.paths.filter((path) => path === `/api/admin/questions/${escaped}`),
  ).toHaveLength(3);
});

test("rotas de edição inválidas e sessões sem permissão não abrem formulários", async () => {
  const site = team();
  for (const path of [
    "/admin/aulas/registro/pistas",
    "/admin/questoes/registro/pistas/outra",
    "/admin/questoes/novo/pistas",
    "/admin/nao-existe",
  ]) {
    expect((await site.get(path)).status).toBe(404);
  }
  expect((await site.get("/admin/provas/%")).status).toBe(400);
  expect(site.paths).not.toContain("/api/admin/me");
  expect((await team(403).get("/admin")).status).toBe(403);
  const login = await team(401).get("/admin");
  expect(login.status).toBe(200);
  expect(await login.text()).toContain("Acesso da equipe");
});
