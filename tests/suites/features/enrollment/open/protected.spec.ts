import { expect, test } from "@playwright/test";
import { sessionCookie } from "~/platform/accounts";
import { editor, exam, question } from "~/platform/fixtures";
import { fixture } from "~/platform/hosting";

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
    const closed = page.getByRole("dialog", { name: "Cadastro fechado" });
    await expect(closed).toBeVisible();
    await expect(page.getByRole("button", { name: "Criar conta" })).toHaveCount(0);
    await expect(closed.locator("a.identity-back")).toHaveCount(0);
    await expect(
      closed.getByRole("link", { name: "Entrar", exact: true }),
    ).toHaveAttribute("href", "/?acesso=entrar");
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
