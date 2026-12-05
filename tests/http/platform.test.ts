import { afterAll, beforeAll, expect, test } from "bun:test";

import { editor, fixture, question } from "../support";

let server: Awaited<ReturnType<typeof fixture>>;

beforeAll(async () => {
  server = await fixture();
}, 90_000);

afterAll(async () => {
  await server?.close();
});

function request(route: string, init?: RequestInit) {
  return fetch(server.origin + route, init);
}

test("o catálogo publicado é o mesmo no Worker e no HTML inicial", async () => {
  const health = await request("/api/health");
  expect(health.status).toBe(200);
  const detail = await request(`/api/questions/${question}`);
  expect(detail.status).toBe(200);
  expect(await detail.text()).toContain("vinte e dez");

  const page = await request(`/questoes/${question}`);
  expect(page.headers.get("content-type")).toContain("text/html");
  expect(await page.text()).toContain("vinte e dez");
});

test("a sessão editorial exige a senha e protege a gravação", async () => {
  const privateRoute = await request("/api/admin/me");
  expect(privateRoute.status).toBe(401);
  const login = await request("/api/admin/login", {
    method: "POST",
    headers: { "content-type": "application/json", origin: server.origin },
    body: JSON.stringify({ username: editor, password: server.password }),
  });
  expect(login.status).toBe(200);
  const cookies = login.headers.getSetCookie();
  expect(cookies.some((entry) => /HttpOnly/i.test(entry))).toBe(true);
  const cookie = cookies.map((entry) => entry.split(";")[0]).join("; ");

  const write = await request(`/api/admin/questions/${question}/hints`, {
    method: "PATCH",
    headers: { cookie, origin: server.origin, "content-type": "application/json" },
    body: JSON.stringify({ hints: ["Comece pela divisão."] }),
  });
  expect(write.status).toBe(403);

  const csrf = (await login.json()).csrfToken;
  const resource = `/api/admin/questions/${question}`;
  const snapshot = await request(resource, { headers: { cookie } });
  const { revision } = await snapshot.json();
  const updates = ["Use o numerador.", "Trace duas barras."];
  const attempts = await Promise.all(
    updates.map((hint) =>
      request(`${resource}/hints`, {
        method: "PATCH",
        headers: {
          cookie,
          origin: server.origin,
          "content-type": "application/json",
          "x-csrf-token": csrf,
        },
        body: JSON.stringify({ revision, hints: [hint] }),
      }),
    ),
  );
  expect(attempts.map((response) => response.status).sort()).toEqual([200, 409]);

  const publicQuestion = await request(`/api/questions/${question}`);
  const accepted = attempts.findIndex((response) => response.ok);
  expect((await publicQuestion.json()).hints).toEqual([updates[accepted]]);
});

test("o Worker entrega a imagem da disciplina com o tipo correto", async () => {
  const media = await request("/art/courses/matematica.webp");
  expect(media.status).toBe(200);
  expect(media.headers.get("content-type")).toContain("image/webp");
  expect(new TextDecoder().decode((await media.arrayBuffer()).slice(8, 12))).toBe(
    "WEBP",
  );
});

test("uma página desconhecida conserva HTTP 404", async () => {
  expect((await request("/caminho-que-nao-existe")).status).toBe(404);
});
