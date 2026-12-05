import { expect, type Page } from "@playwright/test";

import { adminPassword } from "../../http/fixtures/paths.ts";

export async function editorialSession(page: Page) {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Acesso da equipe" })).toBeVisible();
  await page.getByLabel("Usuário").fill("editor-teste");
  await page.getByLabel("Senha", { exact: true }).fill(adminPassword);
  await page.getByRole("button", { name: "Entrar na administração" }).click();
  await expect(page.getByRole("heading", { name: "Acesso da equipe" })).toHaveCount(0);

  const cookies = await page.context().cookies();
  const csrf = cookies.find((cookie) => cookie.name === "atlas_admin_csrf");
  expect(
    cookies.find((cookie) => cookie.name === "atlas_admin_session")?.httpOnly,
  ).toBe(true);
  if (!csrf?.value) {
    throw new Error("O login deve criar o cookie editorial de CSRF.");
  }

  return { "x-csrf-token": csrf.value, origin: new URL(page.url()).origin };
}
