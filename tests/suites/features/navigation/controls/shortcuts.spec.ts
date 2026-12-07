import { expect, type Locator, type Page, test } from "@playwright/test";

const inverted = ["rgb(242, 245, 252)", "rgb(12, 15, 22)"];

test("a navegação pessoal transfere o foco e marca a seção atual em vídeo invertido", async ({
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
  expect(await mark(notebook)).toEqual(inverted);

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
  const current = await shortcut(page, "Sincronizar aparelhos");
  await expect(current).toHaveAttribute("aria-current", "page");
  expect(await mark(current)).toEqual(inverted);
});

test("o atalho de sincronização conserva o nome e só mostra o rótulo quando cabe", async ({
  page,
}) => {
  const widths =
    page.viewportSize()?.width === 390
      ? [320, 360, 375, 390, 414, 720]
      : [861, 1024, 1279, 1280, 1440, 1920];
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
    const label = link.locator(".tab-label");

    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("title", name);
    await expect(label).toBeVisible({ visible: width <= 860 || width >= 1280 });
    expect(await label.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(
      true,
    );
    const bounds = await link.boundingBox();
    expect(bounds?.height).toBeGreaterThanOrEqual(width <= 860 ? 44 : 32);
    expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(width);
  }

  const link = await shortcut(page, name);
  await link.focus();
  await expect(link).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/sincronizar$/);
  await expect(await shortcut(page, name)).toHaveAttribute("aria-current", "page");
});

async function shortcut(page: Page, name: string) {
  const wide = (page.viewportSize()?.width ?? 1440) > 860;
  const header = page.getByRole("banner");

  if (wide) {
    return header
      .getByRole("navigation", { name: "Atalhos pessoais" })
      .getByRole("link", { name });
  }

  const menu = header.locator(".mast-menu");
  if (!(await menu.evaluate((node) => (node as HTMLDetailsElement).open))) {
    await header.getByText("Menu", { exact: true }).click();
  }

  return header
    .getByRole("navigation", { name: "Seções de estudo" })
    .getByRole("link", {
      name,
    });
}

function mark(link: Locator) {
  return link.evaluate((node) => {
    const surface = node.querySelector(".tab-mark");

    return [
      surface ? getComputedStyle(surface).backgroundColor : "",
      getComputedStyle(node).color,
    ];
  });
}

function fill(link: Locator) {
  return link.evaluate((node) => getComputedStyle(node).backgroundColor);
}
