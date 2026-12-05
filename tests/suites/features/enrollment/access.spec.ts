import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";
import { sessionCookie } from "~/features/identity/fixture";
import { editor, exam, question } from "~/platform/fixtures";
import { closeBrowser, fixture } from "~/platform/hosting";

import { signInManager } from "./manager";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("o acesso protegido retorna à questão da prova após autenticar o estudante", async ({
  page,
}) => {
  const site = await fixture(0, true, true);
  const email = `${crypto.randomUUID()}@example.test`;
  const db = await site.host.getD1Database("DB", "atlas-backend");

  try {
    await db
      .prepare(`INSERT INTO student_users (id,email,password_hash,email_verified)
      SELECT ?,?,password_hash,1 FROM admin_users WHERE username=?`)
      .bind(crypto.randomUUID(), email, editor)
      .run();
    const path = `/questoes/${question}?caderno=${exam}`;
    await page.goto(`${site.origin + path}&busca=anotacao`);
    await expect(page.getByRole("heading", { name: "Entrar no Atlas" })).toBeVisible();
    expect(page.url()).not.toContain("anotacao");

    await page.getByLabel("E-mail", { exact: true }).fill(email);
    await page.getByLabel("Senha", { exact: true }).fill(site.password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await expect(page).toHaveURL(site.origin + path);
    await expect(page.getByRole("heading", { name: /questão/i }).first()).toBeVisible();
    expect((await sessionCookie(page))?.expires).toBe(-1);
    expect((await page.goto(`${site.origin}/admin`))?.status()).toBe(403);
  } finally {
    await closeBrowser(page, site);
  }
});

test("a administração abre o cadastro e a confirmação de e-mail usa o fragmento", async ({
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
    await page.getByRole("link", { name: "Criar uma conta" }).click();
    await page.getByLabel("E-mail", { exact: true }).fill(email);
    await page.getByLabel("Senha", { exact: true }).fill(crypto.randomUUID());
    await page.getByRole("button", { name: "Criar conta", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Solicitação recebida");

    const token =
      crypto.randomUUID().replaceAll("-", "") + crypto.randomUUID().replaceAll("-", "");
    const hash = createHash("sha256").update(token).digest("hex");
    await db
      .prepare(`INSERT INTO student_verifications(token_hash, student_id,expires_at)
      SELECT ?,id,unixepoch()+60 FROM student_users WHERE email=?`)
      .bind(hash, email)
      .run();
    const requested: string[] = [];
    page.on("request", (request) => requested.push(request.url()));
    await page.goto(`${site.origin}/?conta=verificar#${token}`);
    await page.getByRole("button", { name: "Verificar e-mail" }).click();
    await expect(page.getByRole("status")).toContainText("E-mail verificado");
    expect(page.url()).not.toContain(token);
    expect(requested.every((url) => !url.includes(token))).toBe(true);
  } finally {
    await closeBrowser(page, site);
  }
});
