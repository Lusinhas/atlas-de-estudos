import { afterEach, beforeEach, expect, test } from "bun:test";
import worker from "~/application/server";
import { siteCache } from "~/application/site";
import { bindings } from "../../support/requests";
import { guest, host, identity, origin } from "./fixture";

beforeEach(async () => {
  await siteCache.purge(origin);
  await host(guest, { "/api/site": identity }).get("/");
});

afterEach(() => siteCache.purge(origin));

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
