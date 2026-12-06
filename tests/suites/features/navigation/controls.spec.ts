import { expect, test } from "@playwright/test";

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
    await notebook.tap();
  } else {
    await notebook.click();
  }

  await expect(page).toHaveURL(/\/caderno$/u);
  await expect(page.getByRole("main")).toBeFocused();
  await expect(notebook).toHaveCSS(
    "box-shadow",
    `rgb(19, 39, 104) 0px ${hasTouch ? 3 : 4}px 0px 0px`,
  );
  await page.mouse.move(0, 0);
  await expect(notebook).toHaveCSS("box-shadow", "rgb(19, 39, 104) 0px 3px 0px 0px");

  await sync.focus();
  await sync.press("Enter");
  await expect(page).toHaveURL(/\/sincronizar$/u);
  await expect(page.getByRole("main")).toBeFocused();
  await expect(sync).toHaveCSS("box-shadow", "rgb(19, 39, 104) 0px 3px 0px 0px");
});

test("o atalho de sincronização conserva espaço para o rótulo no cabeçalho público", async ({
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
    await expect(shortcut.locator(".control-label")).toBeVisible();
    await expect(shortcut.locator(".compact-stroke")).toBeHidden();

    if (width <= 720) {
      const bounds = await shortcut.boundingBox();

      expect(bounds?.height).toBe(39);
      expect(bounds?.width).toBeGreaterThan(39);
    }
  }

  await shortcut.focus();

  await expect(shortcut).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/sincronizar$/);
  await expect(shortcut).toHaveAttribute("aria-current", "page");
});

test("o rodapé e o botão de busca conservam relevo sem deslocamento com movimento reduzido", async ({
  page,
  hasTouch,
}) => {
  const search = page
    .getByRole("main")
    .getByRole("button", { name: "Buscar no Atlas" });
  const lessons = page.getByRole("contentinfo").getByRole("link", { name: "Aulas" });

  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/busca");

    if (!hasTouch) {
      const reduced = reducedMotion === "reduce";
      await search.hover();
      await expect(search).toHaveCSS(
        "transform",
        reduced ? "none" : "matrix(1, 0, 0, 1, 0, -2)",
      );
      await expect(search).toHaveCSS("box-shadow", "rgb(26, 54, 125) 0px 5px 0px 0px");

      await lessons.hover();
      await expect(lessons).toHaveCSS("translate", reduced ? "none" : "0px -1px");
      await expect(lessons).toHaveCSS("box-shadow", "rgb(19, 43, 96) 0px 3px 0px 0px");
    }

    await lessons.press("Enter");
    await expect(page).toHaveURL(/\/aulas$/u);
    await expect(lessons).toHaveAttribute("aria-current", "page");
  }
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
