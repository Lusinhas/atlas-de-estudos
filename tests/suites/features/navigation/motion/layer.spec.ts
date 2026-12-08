import { expect, type Locator, type Page } from "@playwright/test";
import { signInManager } from "~/features/enrollment/manager";
import { test } from "~/platform/hosting/site";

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

async function openAccount(page: Page) {
  const menu = page.locator("#menu-conta");

  if (await menu.evaluate((node) => node.matches(":popover-open"))) {
    return menu;
  }

  if ((page.viewportSize()?.width ?? 1440) < 1024) {
    await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  }

  await page.locator(".side-user").click();

  return menu;
}

function hide(menu: Locator) {
  return menu.evaluate((node: HTMLElement) => {
    node.hidePopover();

    return {
      shown: getComputedStyle(node).display !== "none",
      animated: node.getAnimations().some((item) => item.playState === "running"),
    };
  });
}

function unfold(panel: Locator) {
  return panel.evaluate((node: HTMLDetailsElement) => {
    node.open = true;

    return {
      open: node.open,
      animated: node
        .getAnimations({ subtree: true })
        .some((item) => item.playState === "running"),
    };
  });
}

function settled(target: Locator) {
  return target.evaluate((node) =>
    Promise.all(
      node.getAnimations({ subtree: true }).map((item) => item.finished),
    ).catch(() => undefined),
  );
}
