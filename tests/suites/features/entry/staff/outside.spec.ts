import { expect, type Page } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { editor } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";
import { expectAccount, sidebar } from "./menu";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("fora da área editorial, a equipe mantém a conta e o caminho de volta", async ({
  page,
  site,
}, info) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await db
    .prepare("UPDATE student_settings SET registration_open = 1 WHERE id = 1")
    .run();
  await enterTeam(page, site);
  const response = await page.goto(`${site.origin}/aulas`);

  expect(response?.headers()["cache-control"]).toBe("private, no-store");
  expect(response?.headers().vary).toBe("Cookie");
  const bar = page.getByRole("banner");
  await expect(bar.getByRole("link", { name: "Entrar" })).toHaveCount(0);
  await expect(bar.getByRole("link", { name: "Criar conta" })).toHaveCount(0);
  await expect(bar.getByRole("link", { name: "Meu caderno" })).toHaveCount(0);
  await expectAccount(await sidebar(page));
  await expectMenu(page);

  if (info.project.name === "computador") {
    await page.keyboard.press("Escape");
    await page.setViewportSize({ width: 1100, height: 900 });
    await expectAccount(page.locator("#secoes"));
    await expectMenu(page);
  }
});

async function expectMenu(page: Page) {
  const side = page.locator("#secoes");
  await side.getByRole("button", { name: `Menu da conta de ${editor}` }).click();
  const menu = page.locator("#menu-conta");

  await expect(menu.getByRole("link", { name: "Conta editorial" })).toHaveAttribute(
    "href",
    "/admin/conta",
  );
  await expect(
    menu.getByRole("link", { name: "Área editorial", exact: true }),
  ).toHaveAttribute("href", "/admin");
  await expect(
    menu.getByRole("link", { name: "Sair da área editorial" }),
  ).toHaveAttribute("data-team-signout", "");
  await expect(menu.getByRole("link", { name: "Minha conta" })).toHaveCount(0);
}
