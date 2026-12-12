import { expect } from "@playwright/test";
import { signInManager } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { hide, openAccount, settled, unfold } from "./account";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("o menu da conta anima a entrada e continua visível enquanto sai", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await signInManager(page, site);
  await page.goto(`${site.origin}/aulas`);
  const menu = await openAccount(page);

  await expect(menu).toBeVisible();
  await settled(menu);
  const logout = menu.getByRole("link", { name: "Sair", exact: true });
  const gaps = await logout.evaluate((node) => {
    const panel = node.closest("[popover]")?.getBoundingClientRect();
    const item = node.getBoundingClientRect();

    return (
      panel && [
        item.left - panel.left,
        panel.right - item.right,
        panel.bottom - item.bottom,
      ]
    );
  });
  expect(gaps).toEqual([1, 1, 1]);
  expect(await hide(menu)).toEqual({ shown: true, animated: true });
  await expect(menu).toBeHidden();
});

test("um painel expansível da conta anima a abertura", async ({ page, site }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await signInManager(page, site);
  await page.goto(`${site.origin}/conta`);
  const panel = page.getByRole("main").locator("details").first();

  expect(await unfold(panel)).toEqual({ open: true, animated: true });
  await settled(panel);
  await expect(panel).toHaveJSProperty("open", true);
});

test("com movimento reduzido, o menu e os painéis mudam de imediato", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await signInManager(page, site);
  await page.goto(`${site.origin}/conta`);

  expect(await unfold(page.getByRole("main").locator("details").first())).toEqual({
    open: true,
    animated: false,
  });

  const menu = await openAccount(page);
  await expect(menu).toBeVisible();
  expect(await hide(menu)).toEqual({ shown: false, animated: false });
});

test("pausar as animações faz o menu da conta fechar sem animar", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await signInManager(page, site);
  await page.goto(`${site.origin}/aulas`);
  const menu = await openAccount(page);
  await menu.getByRole("button", { name: "Pausar animações" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");

  const again = await openAccount(page);
  await expect(again).toBeVisible();
  expect(await hide(again)).toEqual({ shown: false, animated: false });
});
