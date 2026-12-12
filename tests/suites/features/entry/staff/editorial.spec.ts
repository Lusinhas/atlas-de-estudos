import { expect, type Page } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { editor } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";
import { expectAccount, sidebar } from "./menu";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a equipe vê a própria conta na área editorial, nunca Entrar ou Criar conta", async ({
  page,
  site,
}, info) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await db
    .prepare("UPDATE student_settings SET registration_open = 1 WHERE id = 1")
    .run();
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin`);
  await expect(
    page.getByRole("heading", { name: "Visão geral", level: 1 }),
  ).toBeVisible();

  const bar = page.getByRole("banner");
  await expect(bar.getByRole("link", { name: "Entrar" })).toHaveCount(0);
  await expect(bar.getByRole("link", { name: "Meu caderno" })).toHaveCount(0);
  await expectAccount(await sidebar(page));

  if (info.project.name === "computador") {
    await page.setViewportSize({ width: 1100, height: 900 });
    await expectAccount(page.locator("#secoes"));
  }

  await signOut(page);
});

async function signOut(page: Page) {
  const side = page.locator("#secoes");
  await side.getByRole("button", { name: `Menu da conta de ${editor}` }).click();
  const menu = page.locator("#menu-conta");

  await expect(menu.getByRole("link", { name: "Conta editorial" })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Minha conta" })).toHaveCount(0);
  await menu.getByRole("link", { name: "Sair da área editorial" }).click();
  await expect(
    page.getByRole("heading", { name: "Acesso da equipe", level: 1 }),
  ).toBeVisible();
  await expect(page.locator(".side-visitor")).toHaveCount(1);
}
