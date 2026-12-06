import { expect, test } from "@playwright/test";
import { sessionCookie } from "~/features/identity/fixture";
import { editor, exam, question } from "~/platform/fixtures";
import { closeBrowser, fixture } from "~/platform/hosting";

import { enter, register } from "./index";
import { signInManager } from "./manager";

test.use({ trace: "off", video: "off", screenshot: "off" });

test.describe("retorno ao acervo protegido", () => {
  let site: Awaited<ReturnType<typeof fixture>>;
  const email = `${crypto.randomUUID()}@example.test`;

  test.beforeAll(async () => {
    site = await fixture(0, true, true);
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare(`INSERT INTO student_users (id,email,password_hash,email_verified)
      SELECT ?,?,password_hash,1 FROM admin_users WHERE username=?`)
      .bind(crypto.randomUUID(), email, editor)
      .run();
  });
  test.afterAll(async () => {
    await site?.close();
  });

  test("o acesso protegido retorna à questão da prova após autenticar o estudante", async ({
    page,
  }) => {
    await page.goto(`${site.origin}/?conta=cadastro`);
    await expect(page.getByRole("heading", { name: "Cadastro fechado" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Criar conta" })).toHaveCount(0);
    const path = `/questoes/${question}?caderno=${exam}`;
    await page.goto(`${site.origin + path}&busca=anotacao`);
    await expect(page.getByRole("heading", { name: "Entrar no Atlas" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Criar conta" })).toHaveCount(0);
    expect(page.url()).not.toContain("anotacao");

    await page.getByLabel("E-mail", { exact: true }).fill(email);
    await page.getByLabel("Senha", { exact: true }).fill(site.password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await expect(page).toHaveURL(site.origin + path);
    await expect(page.getByRole("heading", { name: /questão/i }).first()).toBeVisible();
    expect((await sessionCookie(page))?.expires).toBe(-1);
    expect((await page.goto(`${site.origin}/admin`))?.status()).toBe(403);
  });
});

test("o cadastro aberto pela administração permite entrar sem confirmar o e-mail", async ({
  page,
}) => {
  test.setTimeout(70000);
  const site = await fixture(0, false, true);
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const email = `${crypto.randomUUID()}@example.test`;

  try {
    await signInManager(page, site, true);
    await page.goto(`${site.origin}/admin/estudantes`);
    const refused = await page.evaluate(async () => {
      const result = await fetch("/api/admin/student-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationOpen: false }),
      });
      return { status: result.status, code: (await result.json()).error.code };
    });
    expect(refused).toEqual({ status: 403, code: "CSRF_INVALID" });
    await page.getByLabel("Permitir que estudantes criem contas").check();
    await Promise.all([
      page.waitForNavigation(),
      page.getByRole("button", { name: "Salvar configurações" }).click(),
    ]);
    await expect
      .poll(
        async () =>
          await db
            .prepare("SELECT registration_open FROM student_settings WHERE id=1")
            .first("registration_open"),
      )
      .toBe(1);
    await page.goto(`${site.origin}/conta`);
    await page.getByRole("button", { name: "Sair da conta" }).click();
    const password = crypto.randomUUID();
    await register(page, email, password);
    await expect(page.getByRole("status")).toContainText("Solicitação recebida");

    await expect(page.getByRole("button", { name: /reenviar/i })).toHaveCount(0);
    await page
      .getByRole("main")
      .getByRole("link", { name: "Entrar", exact: true })
      .click();
    await enter(page, email, password);
  } finally {
    await closeBrowser(page, site);
  }
});
