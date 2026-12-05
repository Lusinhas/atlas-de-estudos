import { expect, test } from "bun:test";

import { production } from "~/appearance/hosting/resources";
import { publishedPolicy, verifyRestriction } from "./index";

const visitor = {
  authenticated: false,
  pendingMfa: false,
  methods: [],
  registrationOpen: false,
  emailVerificationRequired: false,
};

test("identifica os modos anônimos e mantém a leitura da instalação anterior", async () => {
  for (const accessRequired of [true, false]) {
    const result = await publishedPolicy(async (url, init) => {
      expect(url).toBe(`${production}/api/student/session`);
      expect(init).toMatchObject({
        method: "GET",
        credentials: "omit",
        redirect: "manual",
      });
      expect(init.headers).toBeUndefined();

      return Response.json({ ...visitor, accessRequired });
    });
    expect(result.accessRequired).toBe(accessRequired);
  }

  const legacy = await publishedPolicy(async () => new Response(null, { status: 404 }));
  expect(legacy.accessRequired).toBe(false);
});

test("não deduz acervo restrito de erro, redirecionamento ou sessão inconsistente", async () => {
  for (const response of [
    Response.redirect(production),
    Response.json({}, { status: 500 }),
    Response.json({ ...visitor, accessRequired: "true" }),
    Response.json({ ...visitor, accessRequired: true, id: "fixture" }),
    Response.json({ ...visitor, accessRequired: true, pendingMfa: true }),
    Response.json({ ...visitor, accessRequired: true, authenticated: true }),
  ]) {
    await expect(publishedPolicy(async () => response)).rejects.toThrow();
  }
});

test("a recusa confirma tanto o contrato HTTP quanto a navegação ao Início", async () => {
  const blocked = () =>
    Response.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
  const gate = () =>
    Response.redirect(new URL("/?conta=entrar&next=%2Faulas", production), 303);
  const check = (api = blocked, page = gate) =>
    verifyRestriction(production, async (url) =>
      new URL(url).pathname === "/aulas" ? page() : api(),
    );

  await expect(check()).resolves.toBeUndefined();
  await expect(check(() => Response.json({ items: [] }))).rejects.toThrow("HTTP 401");
  await expect(
    check(() => Response.json({ error: {} }, { status: 401 })),
  ).rejects.toThrow("erro inesperado");
  await expect(
    check(blocked, () => Response.redirect("https://unexpected.example", 303)),
  ).rejects.toThrow("Início");
  await expect(
    check(blocked, () => Response.json({}, { status: 503 })),
  ).rejects.toThrow("Início");
});
