import { expect, type Locator, type Page } from "@playwright/test";
import { signInManager } from "~/features/enrollment/manager";
import { test } from "~/platform/hosting/site";

const current = ["rgb(231, 231, 227)", "rgb(24, 25, 27)"];

test("sem sessão, a barra oferece a entrada e esconde o caderno pessoal", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${site.origin}/aulas`);
  const shortcuts = page
    .getByRole("banner")
    .getByRole("navigation", { name: "Atalhos pessoais" });
  const login = shortcuts.getByRole("link", { name: "Entrar" });

  await expect(login).toHaveAttribute("href", "/?conta=entrar");
  await expect(shortcuts.getByRole("link", { name: "Meu caderno" })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Seu caderno" })).toHaveCount(0);

  const footer = page
    .getByRole("contentinfo")
    .getByRole("navigation", { name: "Rodapé" });
  for (const [name, href] of [
    ["Meu caderno", "/caderno"],
    ["Revisão espaçada", "/caderno/revisao"],
    ["Estudar sem rede", "/caderno/sem-rede"],
  ] as const) {
    await expect(footer.getByRole("link", { name })).toHaveAttribute("href", href);
  }

  await login.focus();
  await login.press("Enter");

  await expect(page.getByRole("heading", { name: "Entrar no Atlas" })).toBeVisible();
});

test("com sessão, o atalho do caderno conserva o nome e mostra o rótulo quando cabe", async ({
  page,
  site,
}) => {
  const widths =
    page.viewportSize()?.width === 390
      ? [320, 360, 375, 390, 414, 720, 1000]
      : [1024, 1279, 1280, 1599, 1600, 1920];
  const name = "Meu caderno";
  await signInManager(page, site);
  await page.goto(`${site.origin}/`);
  await page.evaluate(() => document.fonts.ready);
  await expect(await shortcut(page, name)).toHaveScreenshot("caderno.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.015,
    scale: "css",
  });

  for (const width of widths) {
    await page.setViewportSize({ width, height: 844 });
    const link = await shortcut(page, name);

    await expect(link).toBeVisible();
    await expect(link).toHaveAccessibleName(name);
    const bounds = await link.boundingBox();
    expect(bounds?.height).toBeGreaterThanOrEqual(width < 1024 ? 44 : 40);
    expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(width);

    if (width >= 1024) {
      const label = link.locator(".tab-label");
      await expect(link).toHaveAttribute("title", name);
      await expect(label).toBeVisible({ visible: width >= 1600 });
      expect(await label.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(
        true,
      );
    }
  }

  const link = await shortcut(page, name);
  await expect(link).toBeVisible();
  await link.focus();
  await expect(link).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/caderno$/);
  const reached = await shortcut(page, name);
  await expect(reached).toHaveAttribute("aria-current", "page");
  expect(await mark(reached)).toEqual(current);
});

async function shortcut(page: Page, name: string) {
  const bar = page
    .getByRole("banner")
    .getByRole("navigation", { name: "Atalhos pessoais" })
    .getByRole("link", { name });

  if (await bar.count()) {
    return bar;
  }

  const drawer = page.locator("#secoes");
  if (!(await drawer.evaluate((node) => node.matches(":popover-open")))) {
    await page.getByRole("button", { name: "Menu", exact: true }).click();
  }

  return page
    .getByRole("navigation", { name: "Seu caderno" })
    .getByRole("link", { name });
}

function mark(link: Locator) {
  return link.evaluate((node) => {
    const surface = node.querySelector(".tab-mark") ?? node;

    return [getComputedStyle(surface).backgroundColor, getComputedStyle(node).color];
  });
}
