import { expect, type Page } from "@playwright/test";
import { editor } from "~/platform/fixtures";
import type { fixture } from "~/platform/hosting";

export async function signInManager(
  page: Page,
  site: Awaited<ReturnType<typeof fixture>>,
  remember = false,
) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const email = `${crypto.randomUUID()}@example.test`;
  await db
    .prepare(`INSERT INTO student_users (id,email,password_hash,email_verified,role)
    SELECT ?,?,password_hash,1,'admin' FROM admin_users WHERE username=?`)
    .bind(crypto.randomUUID(), email, editor)
    .run();

  await page.goto(site.origin);
  await page.getByRole("link", { name: "Entrar", exact: true }).click();
  await page.getByLabel("E-mail", { exact: true }).fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(site.password);
  if (remember) {
    await page.getByRole("checkbox", { name: "Lembrar de mim" }).check();
  }
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible();
}
