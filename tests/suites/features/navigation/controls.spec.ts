import { expect, type Locator, type Page, test } from "@playwright/test";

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

test("o botão de busca e o rodapé reagem sem deslocamento ao passar o ponteiro", async ({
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
      const rest = await face(search);
      await search.hover();
      await expect.poll(() => face(search)).not.toEqual(rest);
      expect((await face(search)).translate).toBe("none");

      await page.mouse.down();
      await expect
        .poll(async () => (await face(search)).translate)
        .toBe(reducedMotion === "reduce" ? "none" : "0px 2px");
      await page.mouse.move(0, 0);
      await page.mouse.up();

      const color = await lessons.evaluate((node) => getComputedStyle(node).color);
      await lessons.hover();
      await expect
        .poll(() => lessons.evaluate((node) => getComputedStyle(node).color))
        .not.toBe(color);
      await expect(lessons).toHaveCSS("translate", "none");
    }

    await lessons.press("Enter");
    await expect(page).toHaveURL(/\/aulas$/u);
    await expect(lessons).toHaveAttribute("aria-current", "page");
  }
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

const inverted = ["rgb(242, 245, 252)", "rgb(12, 15, 22)"];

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

function face(control: Locator) {
  return control.evaluate((node) => {
    const style = getComputedStyle(node);

    return { translate: style.translate, shadow: style.boxShadow };
  });
}

test("as linhas de conexão alinham título e campos e empilham o conteúdo no celular", async ({
  page,
}) => {
  await page.goto("/sincronizar");
  await page.evaluate(() => document.fonts.ready);

  const forms = page.locator(".nb-connect form");
  await expect(forms).toHaveCount(2);
  const [create, join] = await forms.evaluateAll((rows) =>
    rows.map((row) => {
      const title = row.querySelector("h3");
      const field = row.querySelector("label");
      const action = row.querySelector("button");
      if (!title || !field || !action) {
        throw new Error("Cada linha de conexão precisa de título, campo e ação.");
      }

      const bounds = row.getBoundingClientRect();
      const style = getComputedStyle(row);
      const border = Number.parseFloat(style.borderTopWidth);
      return {
        left: bounds.left,
        width: bounds.width,
        bottom: bounds.bottom,
        top: bounds.top,
        start: Number.parseFloat(style.paddingTop) + border,
        end: Number.parseFloat(style.paddingBottom),
        leading: title.getBoundingClientRect().top - bounds.top,
        trailing: bounds.bottom - action.getBoundingClientRect().bottom,
        title: title.getBoundingClientRect().left,
        field: field.getBoundingClientRect().left,
      };
    }),
  );
  expect(create.leading).toBeCloseTo(create.start, 0);
  expect(join.leading).toBeCloseTo(join.start, 0);
  expect(join.trailing).toBeCloseTo(join.end, 0);
  expect(join.left).toBeCloseTo(create.left, 0);
  expect(join.width).toBeCloseTo(create.width, 0);
  expect(join.top).toBeCloseTo(create.bottom, 0);

  if (page.viewportSize()?.width === 390) {
    expect(create.field).toBeCloseTo(create.title, 0);
    expect(create.trailing).toBeCloseTo(create.end, 0);
  } else {
    expect(create.field).toBeGreaterThan(create.title);
    expect(join.field).toBeCloseTo(create.field, 0);
    expect(create.trailing).toBeGreaterThan(join.trailing);
  }
});

test("no modo de cores forçadas a alternativa marcada continua distinguível", async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/aulas/matematica/unidades?modo=exercicios");
  await page.getByRole("button", { name: /Iniciar verificação/ }).click();
  const option = page.locator('label:has(input[type="radio"])').first();
  const choice = option.locator('input[type="radio"]');
  await option.click();
  await expect(choice).toBeChecked();

  await expect(choice).toHaveCSS("appearance", "auto");
  await expect(page.locator("label:has(input:checked)").first()).toHaveCSS(
    "outline-style",
    "solid",
  );
});
