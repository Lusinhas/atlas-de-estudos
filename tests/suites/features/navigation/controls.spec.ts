import { expect, test } from "@playwright/test";

test("o atalho de sincronização usa um símbolo no celular e um rótulo no desktop", async ({
  page,
}) => {
  const widths =
    page.viewportSize()?.width === 390
      ? [320, 360, 375, 390, 414, 720]
      : [721, 850, 1024, 1440];
  const name = "Sincronizar aparelhos";
  const shortcut = page.getByRole("banner").getByRole("link", { name, exact: true });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(shortcut).toHaveScreenshot("sincronizar.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.015,
    scale: "css",
  });

  for (const width of widths) {
    await page.setViewportSize({ width, height: 844 });

    await expect(shortcut).toBeVisible();
    await expect(shortcut).toHaveAttribute("title", name);
    await expect(shortcut.locator("path:visible")).toHaveCount(1);
    await expect(shortcut.locator(".control-label")).toBeVisible({
      visible: width > 720,
    });
    await expect(shortcut.locator(".compact-stroke")).toBeVisible({
      visible: width <= 720,
    });

    if (width <= 720) {
      const bounds = await shortcut.boundingBox();

      expect(bounds?.width).toBe(39);
      expect(bounds?.height).toBe(39);
    }
  }

  await shortcut.focus();

  await expect(shortcut).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/sincronizar$/);
  await expect(shortcut).toHaveAttribute("aria-current", "page");
});

test("cada formulário de sincronização mantém margens internas iguais", async ({
  page,
}) => {
  await page.goto("/sincronizar");

  const forms = page.locator(".nb-columns form");
  await expect(forms).toHaveCount(2);

  for (const form of await forms.all()) {
    const difference = await form.evaluate((panel) => {
      const first = panel.firstElementChild?.getBoundingClientRect();
      const last = panel.lastElementChild?.getBoundingClientRect();
      const bounds = panel.getBoundingClientRect();

      return first && last
        ? Math.abs(first.top - bounds.top - (bounds.bottom - last.bottom))
        : Infinity;
    });

    expect(difference).toBeLessThan(1);
  }
});
