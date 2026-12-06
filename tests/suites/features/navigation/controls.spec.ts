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

test("os painéis de sincronização alinham as colunas e acomodam o conteúdo no celular", async ({
  page,
}) => {
  await page.goto("/sincronizar");
  await page.evaluate(() => document.fonts.ready);

  const forms = page.locator(".nb-columns form");
  await expect(forms).toHaveCount(2);
  const [create, join] = await forms.evaluateAll((panels) =>
    panels.map((panel) => {
      const title = panel.querySelector("h3");
      const action = panel.querySelector("button");
      if (!title || !action) {
        throw new Error(
          "Cada painel de sincronização precisa de um título e uma ação.",
        );
      }

      const bounds = panel.getBoundingClientRect();
      return {
        left: bounds.left,
        top: bounds.top,
        bottom: bounds.bottom,
        leading: title.getBoundingClientRect().top - bounds.top,
        trailing: bounds.bottom - action.getBoundingClientRect().bottom,
      };
    }),
  );
  const mobile = page.viewportSize()?.width === 390;
  const inset = mobile ? 17 : 27;
  expect(create.leading).toBeCloseTo(inset, 0);
  expect(join.leading).toBeCloseTo(inset, 0);
  expect(join.trailing).toBeCloseTo(inset, 0);

  if (mobile) {
    expect(create.trailing).toBeCloseTo(inset, 0);
    expect(join.left).toBeCloseTo(create.left, 0);
    expect(join.top - create.bottom).toBeCloseTo(15, 0);
  } else {
    expect(join.top).toBeCloseTo(create.top, 0);
    expect(join.bottom).toBeCloseTo(create.bottom, 0);
    expect(create.trailing).toBeGreaterThan(join.trailing);
  }
});
