import { expect, type Locator, type Page, test } from "@playwright/test";

const current = ["rgb(231, 231, 227)", "rgb(24, 25, 27)"];

test("a navegação pessoal transfere o foco e marca o atalho atual", async ({
  page,
  hasTouch,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const header = page.getByRole("banner");
  const notebook = header.getByRole("link", { name: "Meu caderno" });
  if (hasTouch) {
    await notebook.tap();
  } else {
    await notebook.click();
  }

  await expect(page).toHaveURL(/\/caderno$/u);
  await expect(page.getByRole("main")).toBeFocused();
  await expect(notebook).toHaveAttribute("aria-current", "page");
  expect(await mark(notebook)).toEqual(current);

  const sync = await shortcut(page, "Sincronizar aparelhos");
  if (!hasTouch) {
    const rest = await fill(sync);
    await sync.hover();
    await expect.poll(() => fill(sync)).not.toBe(rest);
    await page.mouse.move(0, 0);
    await expect.poll(() => fill(sync)).toBe(rest);
  }

  await sync.focus();
  await sync.press("Enter");
  await expect(page).toHaveURL(/\/sincronizar$/u);
  await expect(page.getByRole("main")).toBeFocused();
  const reached = await shortcut(page, "Sincronizar aparelhos");
  await expect(reached).toHaveAttribute("aria-current", "page");
  expect(await mark(reached)).toEqual(current);
});

test("o atalho de sincronização conserva o nome e só mostra o rótulo quando cabe", async ({
  page,
}) => {
  const widths =
    page.viewportSize()?.width === 390
      ? [320, 360, 375, 390, 414, 720, 1000]
      : [1024, 1279, 1280, 1599, 1600, 1920];
  const name = "Sincronizar aparelhos";
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(await shortcut(page, name)).toHaveScreenshot("sincronizar.png", {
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
    } else {
      await close(page);
    }
  }

  const link = await shortcut(page, name);
  await link.focus();
  await expect(link).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/sincronizar$/);
  await expect(await shortcut(page, name)).toHaveAttribute("aria-current", "page");
});

async function shortcut(page: Page, name: string) {
  const wide = (page.viewportSize()?.width ?? 1440) >= 1024;

  if (wide) {
    return page
      .getByRole("banner")
      .getByRole("navigation", { name: "Atalhos pessoais" })
      .getByRole("link", { name });
  }

  const drawer = page.locator("#secoes");
  if (!(await drawer.evaluate((node) => node.matches(":popover-open")))) {
    await page.getByRole("button", { name: "Menu", exact: true }).click();
  }

  return page
    .getByRole("navigation", { name: "Seu caderno e conta" })
    .getByRole("link", { name });
}

async function close(page: Page) {
  await page.locator("#secoes").evaluate((node) => {
    if (node.matches(":popover-open")) {
      (node as HTMLElement).hidePopover();
    }
  });
}

function mark(link: Locator) {
  return link.evaluate((node) => {
    const surface = node.querySelector(".tab-mark") ?? node;

    return [getComputedStyle(surface).backgroundColor, getComputedStyle(node).color];
  });
}

function fill(link: Locator) {
  return link.evaluate((node) => getComputedStyle(node).backgroundColor);
}
