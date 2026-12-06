import { expect, type Page, test } from "@playwright/test";

test("a navegação pessoal transfere o foco e mantém o realce apenas sob o mouse", async ({
  page,
  hasTouch,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const header = page.getByRole("banner");
  const notebook = header.getByRole("link", { name: "Meu caderno" });
  const sync = header.getByRole("link", { name: "Sincronizar aparelhos" });
  if (hasTouch) {
    await openHeaderMenu(page);
    await notebook.tap();
  } else {
    await notebook.click();
  }

  await expect(page).toHaveURL(/\/caderno$/u);
  await expect(page.getByRole("main")).toBeFocused();
  await openHeaderMenu(page);
  await expect(notebook).toHaveCSS(
    "background-color",
    hasTouch ? "rgb(40, 60, 92)" : "rgb(52, 78, 116)",
  );
  await page.mouse.move(0, 0);
  await expect(notebook).toHaveCSS("background-color", "rgb(40, 60, 92)");

  await sync.focus();
  await sync.press("Enter");
  await expect(page).toHaveURL(/\/sincronizar$/u);
  await expect(page.getByRole("main")).toBeFocused();
  await openHeaderMenu(page);
  await expect(sync).toHaveCSS("background-color", "rgb(40, 60, 92)");
});

test("o atalho de sincronização mantém o nome acessível no cabeçalho público", async ({
  page,
}) => {
  const widths =
    page.viewportSize()?.width === 390
      ? [320, 360, 375, 390, 414, 720]
      : [721, 850, 1024, 1221, 1280, 1440];
  const name = "Sincronizar aparelhos";
  const shortcut = page.getByRole("banner").getByRole("link", { name, exact: true });
  await page.goto("/");
  await openHeaderMenu(page);
  await page.evaluate(() => document.fonts.ready);
  await expect(shortcut).toHaveScreenshot("sincronizar.png", {
    animations: "disabled",
    maxDiffPixelRatio: 0.015,
    scale: "css",
  });

  for (const width of widths) {
    await page.setViewportSize({ width, height: 844 });
    await openHeaderMenu(page);

    await expect(shortcut).toBeVisible();
    await expect(shortcut).toHaveAttribute("title", name);
    await expect(shortcut.locator("path:visible")).toHaveCount(1);
    await expect(shortcut.locator(".control-label")).toBeVisible();

    expect((await shortcut.boundingBox())?.height).toBeGreaterThanOrEqual(37);
    const rail = page.locator(".mast-desktop > .wrap");
    if (await rail.isVisible()) {
      expect(
        await rail.evaluate((item) => item.scrollWidth - item.clientWidth),
      ).toBeLessThanOrEqual(1);
    }
  }

  await shortcut.focus();

  await expect(shortcut).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/sincronizar$/);
  await openHeaderMenu(page);
  await expect(shortcut).toHaveAttribute("aria-current", "page");
});

test("a navegação e a busca indicam a interação sem deslocamento com movimento reduzido", async ({
  page,
  hasTouch,
}) => {
  const search = page
    .getByRole("main")
    .getByRole("button", { name: "Buscar no Atlas" });
  const lessons = page
    .getByRole("navigation", { name: "Seções de estudo" })
    .getByRole("link", { name: "Aulas" });

  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/busca");

    if (hasTouch) {
      await openHeaderMenu(page);
    }

    if (!hasTouch) {
      const reduced = reducedMotion === "reduce";
      await search.hover();
      await expect(search).toHaveCSS(
        "transform",
        reduced ? "none" : "matrix(1, 0, 0, 1, 0, -2)",
      );
      await expect(search).toHaveCSS("box-shadow", "rgb(20, 47, 116) 0px 3px 0px 0px");

      await lessons.hover();
      await expect(lessons).toHaveCSS("translate", reduced ? "none" : "0px -1px");
      await expect(lessons).toHaveCSS("background-color", "rgb(35, 46, 64)");
    }

    await lessons.press("Enter");
    await expect(page).toHaveURL(/\/aulas$/u);
    if (hasTouch) {
      await openHeaderMenu(page);
    }

    await expect(lessons).toHaveAttribute("aria-current", "page");
  }
});

test("os painéis de sincronização alinham as colunas e acomodam o conteúdo no celular", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/sincronizar");
  await page.evaluate(() => document.fonts.ready);

  const forms = page.locator(".nb-columns form");
  await expect(forms).toHaveCount(2);
  const widths = hasTouch ? [320, 390] : [1024, 1440];

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    const [create, join] = await forms.evaluateAll((panels) =>
      panels.map((panel) => {
        const title = panel.querySelector("h3")?.getBoundingClientRect();
        const field = panel.querySelector("input")?.getBoundingClientRect();
        const last = panel.querySelector("label:last-of-type")?.getBoundingClientRect();
        const action = panel.querySelector("button")?.getBoundingClientRect();

        if (!title || !field || !last || !action) {
          throw new Error("Cada painel precisa de título, campos e ação.");
        }

        const { left, right, top, bottom } = panel.getBoundingClientRect();
        const style = getComputedStyle(panel);
        const dividerTop = Number.parseFloat(style.borderTopWidth);
        const dividerLeft = Number.parseFloat(style.borderLeftWidth);

        return {
          bounds: { left, right, top, bottom },
          title: { left: title.left, top: title.top },
          field: { left: field.left, right: field.right, top: field.top },
          action: { left: action.left, right: action.right },
          afterField: action.top - last.bottom,
          topGutter: title.top - top - dividerTop,
          leftGutter: title.left - left - dividerLeft,
          rightGutter: right - field.right - Number.parseFloat(style.borderRightWidth),
          bottomGutter:
            bottom - action.bottom - Number.parseFloat(style.borderBottomWidth),
          dividerLeft,
          dividerTop,
          overflow: panel.scrollWidth - panel.clientWidth,
        };
      }),
    );

    for (const panel of [create, join]) {
      expect(panel.topGutter).toBeGreaterThan(0);
      expect(panel.leftGutter).toBeGreaterThan(0);
      expect(panel.bottomGutter).toBeGreaterThan(0);
      expect(panel.rightGutter).toBeCloseTo(panel.leftGutter, 0);
      expect(panel.field.left).toBeCloseTo(panel.title.left, 0);
      expect(panel.action.left).toBeCloseTo(panel.title.left, 0);
      expect(panel.action.right).toBeLessThanOrEqual(panel.field.right);
      expect(panel.afterField).toBeGreaterThan(0);
      expect(panel.overflow).toBe(0);
    }
    expect(join.topGutter).toBeCloseTo(create.topGutter, 0);
    expect(join.leftGutter).toBeCloseTo(create.leftGutter, 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    if (hasTouch) {
      expect(join.bounds.left).toBeCloseTo(create.bounds.left, 0);
      expect(join.bounds.right).toBeCloseTo(create.bounds.right, 0);
      expect(join.bounds.top).toBeCloseTo(create.bounds.bottom, 0);
      expect(join.dividerTop).toBeGreaterThan(0);
      expect(join.bottomGutter).toBeCloseTo(create.bottomGutter, 0);
    } else {
      expect(join.bounds.left).toBeCloseTo(create.bounds.right, 0);
      expect(join.bounds.top).toBeCloseTo(create.bounds.top, 0);
      expect(join.bounds.bottom).toBeCloseTo(create.bounds.bottom, 0);
      expect(join.title.top).toBeCloseTo(create.title.top, 0);
      expect(join.field.top).toBeCloseTo(create.field.top, 0);
      expect(join.dividerLeft).toBeGreaterThan(0);
    }
  }
});

async function openHeaderMenu(page: Page) {
  const menu = page.getByLabel("Menu", { exact: true });
  if (!(await menu.isVisible())) {
    return;
  }

  const details = menu.locator("..");
  if ((await details.getAttribute("open")) === null) {
    await menu.click();
  }
}
