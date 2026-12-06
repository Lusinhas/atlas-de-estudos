import { expect, test } from "@playwright/test";

test("a busca do cabeçalho percorre as sugestões e fecha ao pressionar Escape", async ({
  page,
}) => {
  await page.route("**/api/search?*", (route) => route.fulfill({ json: {} }));
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  const header = page.getByRole("banner");
  const search = header.getByRole("combobox", { name: "Buscar em todo o Atlas" });

  await header.getByLabel("Abrir busca", { exact: true }).click();
  const menu = header.getByRole("dialog", { name: "Buscar no Atlas" });
  await expect(menu.getByRole("heading")).toHaveCount(0);
  await expect(menu.getByRole("button")).toHaveCount(1);
  await expect(menu).toHaveCSS("color-scheme", "dark");
  await expect(search).toBeFocused();
  const [field, close] = await Promise.all([
    menu.locator(".finder-field").boundingBox(),
    menu.getByRole("button", { name: "Fechar busca" }).boundingBox(),
  ]);
  if (!field || !close) {
    throw new Error("O campo e o botão de fechar precisam estar visíveis.");
  }
  expect(close.y).toBeCloseTo(field.y, 0);
  expect(close.height).toBe(field.height);

  await expect(menu.getByRole("option")).toHaveCount(3);
  const alignment = await menu.evaluate((dialog) => {
    const left = (selector: string) =>
      dialog.querySelector(selector)?.getBoundingClientRect().left;

    return {
      fieldIcon: left(".finder-cue"),
      resultIcon: left(".cue"),
      input: left("input"),
      resultText: left(".match"),
    };
  });
  expect(alignment.fieldIcon).toBe(alignment.resultIcon);
  expect(alignment.input).toBe(alignment.resultText);
  await search.press("ArrowUp");
  await expect(
    header.getByRole("option", { name: /Oficina de redação/ }),
  ).toHaveAttribute("aria-selected", "true");
  await search.press("ArrowDown");
  await expect(
    header.getByRole("option", { name: /Biblioteca de aulas/ }),
  ).toHaveAttribute("aria-selected", "true");

  await search.press("Escape");
  await expect(search).toHaveAttribute("aria-expanded", "false");
  await search.click();
  await expect(search).toHaveAttribute("aria-expanded", "true");
  await search.fill("sem correspondência");
  await expect(header.getByRole("status")).toHaveText("Nenhuma sugestão encontrada");
  await search.press("ArrowUp");
  await expect(search).not.toHaveAttribute("aria-activedescendant", /./);

  await search.press("Tab");
  await expect(
    menu.getByRole("link", { name: "Ver todos os resultados" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(search).toBeFocused();
  await expect(search).toHaveAttribute("aria-expanded", "false");
  await expect(header.getByRole("option")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(search).toBeHidden();
  await expect(header.getByLabel("Abrir busca", { exact: true })).toBeFocused();
});

test("uma resposta antiga não repõe as sugestões depois de mudar a consulta", async ({
  page,
}) => {
  const earlier = Promise.withResolvers<void>();
  await page.route("**/api/search?*", async (route) => {
    const term = new URL(route.request().url()).searchParams.get("search");
    if (term === "primeira") {
      await earlier.promise;
    }

    await route.fulfill({
      json: {
        lessons: [{ id: term, title: `Aula ${term}`, courseSlug: "matematica" }],
      },
    });
  });

  try {
    await page.goto("/");
    await page.getByLabel("Abrir busca", { exact: true }).click();
    const search = page.getByRole("combobox", { name: "Buscar em todo o Atlas" });
    const request = page.waitForRequest((value) =>
      value.url().includes("search=primeira"),
    );
    await search.fill("primeira");
    await request;
    await search.fill("segunda");
    const current = page.getByRole("option", { name: /Aula segunda/ });
    await expect(current).toBeVisible();
    await expect(page.getByRole("banner").getByRole("status")).toHaveText("1 sugestão");
    earlier.resolve();
    await search.press("ArrowDown");
    await expect(current).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("option")).toHaveCount(1);
  } finally {
    earlier.resolve();
  }
});

test("a busca conserva o texto digitado antes de o JavaScript carregar", async ({
  page,
}) => {
  const assets = Promise.withResolvers<void>();
  await page.route("**/app.js", async (route) => {
    await assets.promise;
    await route.continue();
  });

  try {
    await page.goto("/", { waitUntil: "commit" });
    await page.getByLabel("Abrir busca", { exact: true }).click();
    const search = page.getByRole("combobox", { name: "Buscar em todo o Atlas" });
    const term = "digitado antes de carregar";
    await search.fill(term);
    assets.resolve();
    await page.waitForLoadState();
    await search.click();
    await expect(search).toHaveAttribute("aria-expanded", "true");
    await expect(search).toHaveValue(term);
    await search.press("Enter");
    await expect.poll(() => new URL(page.url()).searchParams.get("busca")).toBe(term);
    await expect(
      page.getByRole("heading", { name: "Nenhum resultado", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("main").getByRole("status")).toHaveText(
      "Experimente outro tema ou palavra.",
    );
  } finally {
    assets.resolve();
  }
});

test("a busca mantém tema e ação na mesma superfície em telas estreitas", async ({
  page,
}) => {
  await page.goto("/busca");
  const frame = page.locator(".search-console");
  const field = frame.getByRole("searchbox", { name: "Tema ou palavra" });
  const button = frame.getByRole("button", { name: "Buscar no Atlas" });

  for (const width of [320, 390, 690, 691, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(field).toBeVisible();
    await expect(button).toBeVisible();

    const [bounds, input, action] = await Promise.all([
      frame.boundingBox(),
      field.boundingBox(),
      button.boundingBox(),
    ]);
    if (!bounds || !input || !action) {
      throw new Error("O campo e a ação precisam caber no painel de busca.");
    }

    expect(input.x + input.width).toBeLessThanOrEqual(bounds.x + bounds.width);
    expect(action.x + action.width).toBeLessThanOrEqual(bounds.x + bounds.width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});
