import { afterEach, beforeEach, expect, test } from "bun:test";
import worker from "~/application/server";
import { siteCache } from "~/application/site";
import { destination } from "~/features/identity/session";
import { bindings } from "../worker/requests";

const guest = {
  authenticated: false,
  pendingMfa: false,
  methods: [],
  registrationOpen: false,
  emailVerificationRequired: false,
  accessRequired: true,
};

const origin = "https://atlas.test";

const identity = {
  name: "Atlas de Estudos",
  shortName: "Atlas",
  icon: null,
  version: "1",
};

beforeEach(async () => {
  await siteCache.purge(origin);
  await host(guest, { "/api/site": identity }).get("/");
});

afterEach(() => siteCache.purge(origin));

function host(student: object, extra: Record<string, object> = {}) {
  const requests: { path: string; cookie: string | null }[] = [];
  const replies: Record<string, object> = { ...extra, "/api/student/session": student };
  const API = {
    async fetch(request: Request) {
      const path = new URL(request.url).pathname;
      requests.push({ path, cookie: request.headers.get("cookie") });
      return path in replies
        ? Response.json(replies[path])
        : new Response(null, { status: 404 });
    },
  };

  return {
    requests,
    get(path: string, cookie = "") {
      return worker.fetch(
        new Request(new URL(path, "https://atlas.test"), { headers: { cookie } }),
        { ...bindings, API },
      );
    },
  };
}

test("somente o Início anônimo renderiza HTML no modo obrigatório", async () => {
  const site = host(guest);
  const home = await site.get("/");
  const html = await home.text();
  expect(html).toContain("Preparação para o");
  expect(html).toContain("Conhecer o Atlas");
  expect(html).toContain("O cadastro está fechado");
  expect(html).not.toContain("O cadastro está aberto");
  expect(html).not.toContain('type="password"');
  expect(html).toContain('href="/?conta=entrar"');
  expect(await (await site.get("/?conta=entrar")).text()).toContain("Entrar no Atlas");
  const paths = [
    "/aulas",
    "/busca",
    "/provas",
    "/caderno",
    "/admin",
    "/api/docs",
    "/api/docs/",
    "/api/docs/swagger-ui.css",
    "/aulas/estrategias-de-prova",
    "/desconhecido.html",
    "/caderno/sem-rede/leitor.html",
    "/entrar",
    "/cadastro",
    "/conta",
    "/verificar-email",
  ];
  for (const path of paths) {
    const response = await site.get(path);

    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toMatch(
      path === "/verificar-email"
        ? /^\/\?conta=verificar/
        : /^\/\?acesso=(entrar|cadastro)/,
    );
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(response.headers.get("vary")).toBe("Cookie");
    expect(await response.text()).toBe("");
  }

  expect((await site.get("/sw.js")).status).toBe(403);
  expect(new Set(site.requests.map(({ path }) => path))).toEqual(
    new Set(["/api/student/session"]),
  );
});

test("retorna ao caderno da prova sem guardar buscas, tokens nem endereços externos", async () => {
  const origin = "https://atlas.test";
  const site = host(guest);
  const response = await site.get(
    "/questoes/item?examId=simulado-2026&page=2&token=privado&busca=texto",
  );
  const login = new URL(response.headers.get("location") ?? "", origin);

  expect(destination(login)).toBe("/questoes/item?examId=simulado-2026&page=2");
  expect(login.href).not.toMatch(/privado|texto/);
  for (const next of [
    "//externo.test",
    "/admin",
    "/%2fexterno.test",
    "/conta",
    "https://x.test",
  ]) {
    login.searchParams.set("next", next);
    expect(destination(login)).toBe("/conta");
  }
});

test("a sessao de estudante só chega ao catálogo e à API de conta", async () => {
  const id = crypto.randomUUID();
  const cookie = `atlas_student_session=${id}; atlas_admin_csrf=other; tracking=other`;
  const site = host({
    ...guest,
    authenticated: true,
    role: "student",
    id,
    email: "conta@example.test",
  });

  const home = await (await site.get("/", cookie)).text();
  expect(home).toContain("Sua conta já dá acesso às aulas");
  expect(home).not.toContain("Entre com sua conta de estudante para acessar o acervo.");
  expect((await site.get("/conta", cookie)).status).toBe(200);
  expect((await site.get("/admin", cookie)).status).toBe(403);
  expect(
    (await site.get("/caderno/sem-rede", cookie)).headers.get("x-atlas-offline"),
  ).toBeNull();
  const reader = await site.get("/caderno/sem-rede/leitor.html", cookie);
  const offline = await reader.text();
  expect(offline).not.toContain("A leitura sem rede está");
  expect(offline).toContain("Aulas baixadas");
  expect(offline).not.toContain("Baixar conjunto");
  expect(reader.headers.get("cache-control")).toContain("private");
  expect(
    site.requests.every((call) => call.cookie === `atlas_student_session=${id}`),
  ).toBe(true);
});

test("a capa pública continua disponível quando a sessão não responde", async () => {
  const origin = "https://atlas.test";
  const visit = (path: string) =>
    worker.fetch(new Request(new URL(path, origin)), bindings);
  const home = await visit("/");

  expect(home.status).toBe(200);
  const html = await home.text();
  expect(html).toContain("Preparação para o");
  expect(html).not.toContain('type="password"');

  expect((await visit("/?conta=entrar")).status).toBe(503);
  expect((await visit("/aulas")).status).toBe(503);
});

test("o HTML de cadastro e confirmação não concede reenvio sem uma inscrição na aba", async () => {
  const closed = await (await host(guest).get("/?conta=cadastro")).text();
  expect(closed).toContain("<title>Cadastro fechado · Atlas de Estudos</title>");
  expect(closed).not.toContain('name="password"');
  const enabled = host({
    ...guest,
    registrationOpen: true,
    emailVerificationRequired: true,
  });

  const home = await (await enabled.get("/")).text();
  expect(home).toContain("O cadastro está aberto para novos estudantes");
  expect(home).toContain('href="/?conta=cadastro"');

  for (const screen of ["entrar", "verificar", "confira-email"]) {
    const response = await enabled.get(`/?conta=${screen}`);
    expect(response.status).toBe(200);
    const body = await response.text();
    expect(body).not.toContain("Reenviar e-mail");

    if (screen === "confira-email") {
      expect(body).toContain("Confira seu e-mail");
      expect(body).not.toContain('name="email"');
    }
  }
});
