import { afterEach, beforeEach, expect, test } from "bun:test";
import worker from "~/application/server";
import { siteCache } from "~/application/site";
import { brandIcons, readerPath } from "~/features/notebook/worker/policy";
import { bindings } from "../worker/requests";

const origin = "https://atlas.test";
const icon = {
  key: "c0ffee",
  url: "/api/site/icon/c0ffee.png",
  width: 512,
  height: 512,
};
const identity = {
  name: "Cursinho Popular da Vila",
  shortName: "Cursinho",
  icon,
  version: "4",
};
const visitor = {
  authenticated: false,
  pendingMfa: false,
  methods: [],
  registrationOpen: true,
  emailVerificationRequired: false,
  accessRequired: false,
};

beforeEach(() => siteCache.purge(origin));
afterEach(() => siteCache.purge(origin));

async function page(path: string) {
  const API = {
    async fetch(request: Request) {
      const route = new URL(request.url).pathname;
      const replies: Record<string, object> = {
        "/api/site": identity,
        "/api/student/session": visitor,
      };

      return route in replies
        ? Response.json(replies[route])
        : new Response(null, { status: 404 });
    },
  };
  const response = await worker.fetch(new Request(new URL(path, origin)), {
    ...bindings,
    API,
  });

  return { response, html: await response.text() };
}

function mentions(html: string) {
  const text = [...html.matchAll(/>([^<]+)</g)].map(([, value]) => value);
  const labels = [...html.matchAll(/(?:aria-label|content|alt)="([^"]*)"/g)].map(
    ([, value]) => value,
  );

  return [...text, ...labels].filter((value) => /\bAtlas\b/.test(value));
}

test("o HTML sem JavaScript do Início já mostra o nome e o ícone configurados", async () => {
  const { html } = await page("/");

  expect(html).toContain(
    "<title>Cursinho Popular da Vila · Aulas, questões e provas de vestibular</title>",
  );
  expect(html).toContain(
    '<meta name="application-name" content="Cursinho Popular da Vila"/>',
  );
  expect(html).toContain(`<link rel="icon" href="${icon.url}"/>`);
  expect(html).toContain(`<link rel="apple-touch-icon" href="${icon.url}"/>`);
  expect(html).toContain('<link rel="manifest" href="/manifest.webmanifest?v=4"/>');
  expect(html).toContain('aria-label="Cursinho Popular da Vila, início"');
  expect(html).toContain('<span class="brand-name">Cursinho</span>');
  expect(html).toContain('aria-label="Buscar no Cursinho"');
  expect(html).toContain("Conhecer o Cursinho");
  expect(html).toContain("Sobre o Cursinho");
  expect(html).toContain(
    "Quem criou as ilustrações, as fontes e os ícones do Cursinho?",
  );
  expect(mentions(html)).toEqual([]);
});

test("a entrada, a página ausente e a documentação usam a identidade configurada", async () => {
  const entry = await page("/entrar");
  const missing = await page("/endereco-que-nao-existe");
  const docs = await page("/api/docs");

  expect(entry.html).toContain(
    "<title>Entrar no Cursinho · Cursinho Popular da Vila</title>",
  );
  expect(entry.html).toContain("Use o e-mail e a senha da sua conta do Cursinho.");
  expect(missing.response.status).toBe(404);
  expect(missing.html).toContain(
    "<title>Página não encontrada · Cursinho Popular da Vila</title>",
  );
  expect(missing.html).toContain(
    "Este endereço não corresponde a uma página do Cursinho.",
  );
  expect(docs.html).toContain(
    "<title>Documentação da API · Cursinho Popular da Vila</title>",
  );
  expect(docs.html).toContain('aria-label="Cursinho Popular da Vila, início"');
  expect(docs.response.headers.get("content-security-policy")).toContain(
    "manifest-src 'self'",
  );

  for (const { html } of [entry, missing, docs]) {
    expect(mentions(html)).toEqual([]);
  }
});

test("o leitor sem rede guardado leva a marca e o ícone que o aparelho vai guardar", async () => {
  const { response, html } = await page(readerPath);

  expect(response.headers.get("x-atlas-offline")).toBe("public");
  expect(html).toContain('<span class="brand"><img src="/api/site/icon/c0ffee.png"');
  expect(html).toContain('<span class="brand-name">Cursinho</span>');
  expect(brandIcons(html)).toEqual([icon.url]);
  expect(mentions(html)).toEqual([]);
});

test("as aulas baixadas não apontam para si mesmas e o leitor de uma aula volta à lista", async () => {
  const library = await page(readerPath);
  const lesson = await page(`${readerPath}?aula=geo`);

  expect(library.html).toContain('<h1 id="nb-library-title">Aulas baixadas</h1>');
  expect(library.html).toContain("Consultando as aulas deste aparelho…");
  expect(library.html).not.toContain("Aulas baixadas</a>");
  expect(lesson.html).toContain("Aulas baixadas</a>");
  expect(lesson.html).toContain("Abrindo aula…");
});
