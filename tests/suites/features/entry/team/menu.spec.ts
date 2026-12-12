import { expect } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test("Criar registro oferece todas as coleções mesmo em uma tela baixa", async ({
  page,
  site,
}) => {
  const width = page.viewportSize()?.width ?? 1280;
  await page.setViewportSize({ width, height: 520 });
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin`);
  const trigger = page.getByRole("button", { name: "Criar registro" });
  const menu = page.getByRole("navigation", { name: "Criar registro em" });
  const files = menu.getByRole("link", { name: "Arquivos" });

  await trigger.focus();
  await trigger.press("Enter");
  await expect(menu).toBeVisible();
  await files.focus();
  await expect(files).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await files.click();
  await expect(page).toHaveURL(/\/admin\/arquivos#criar$/);
  await expect(page.getByRole("region", { name: "Novo arquivo" })).toBeVisible();
});
