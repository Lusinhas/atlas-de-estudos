import { expect, type Locator, type Page, test } from "@playwright/test";

test("a busca do cabeçalho percorre as sugestões e fecha ao pressionar Escape", async ({
  page,
}) => {
  await page.route("**/api/search?*", (route) => route.fulfill({ json: {} }));
  await page.goto("/");
  const header = page.getByRole("banner");
  const search = await finder(page);

  await search.press("ArrowUp");
  await expect(
    header.getByRole("option", { name: /Oficina de redação/ }),
  ).toHaveAttribute("aria-selected", "true");
  await search.press("ArrowDown");
  await expect(
    header.getByRole("option", { name: /Biblioteca de aulas/ }),
  ).toHaveAttribute("aria-selected", "true");

  const narrow = (page.viewportSize()?.width ?? 0) < 1024;
  await search.press("Escape");
  await expect(search).toHaveAttribute("aria-expanded", "false");
  if (narrow) {
    await expect(search).toBeHidden();
    await finder(page);
  }

  await search.click();
  await expect(search).toHaveAttribute("aria-expanded", "true");
  await search.fill("sem correspondência");
  await expect(header.getByRole("status")).toHaveText("Nenhuma sugestão encontrada");
  await search.press("ArrowUp");
  await expect(search).not.toHaveAttribute("aria-activedescendant", /./);

  await search.press("Tab");
  await expect(header.getByRole("button", { name: "Buscar no acervo" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(search).toBeFocused();
  await expect(search).toHaveAttribute("aria-expanded", "false");
  if (narrow) {
    await page.keyboard.press("Escape");
    await expect(search).toBeHidden();
    await expect(page.locator("#busca-global input[name=busca]")).toHaveValue(
      "sem correspondência",
    );
  }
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
    const search = await finder(page);
    const request = page.waitForRequest((value) =>
      value.url().includes("search=primeira"),
    );
    await search.fill("primeira");
    await request;
    await search.fill("segunda");
    const current = page.getByRole("option", { name: /Aula segunda/ });
    await expect(current).toBeVisible();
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
  await page.route("**/modules/app-*.js", async (route) => {
    await assets.promise;
    await route.continue();
  });

  try {
    await page.goto("/", { waitUntil: "commit" });
    const search = await finder(page);
    const term = "digitado antes de carregar";
    await search.fill(term);
    assets.resolve();
    await page.waitForLoadState();
    await finder(page);
    await search.click();
    await expect(search).toHaveAttribute("aria-expanded", "true");
    await expect(search).toHaveValue(term);
    await search.press("Enter");
    await expect.poll(() => new URL(page.url()).searchParams.get("busca")).toBe(term);
    await expect(page.getByRole("main").getByRole("status")).toHaveText(
      `Nenhum resultado para “${term}”. Experimente outro termo.`,
    );
  } finally {
    assets.resolve();
  }
});

test("os campos de busca com texto não mostram o x nativo do navegador", async ({
  page,
}) => {
  await page.route("**/api/search?*", (route) => route.fulfill({ json: {} }));
  await page.goto("/aulas?busca=zzz");
  const filter = page
    .locator("form[data-catalog-filter]")
    .getByRole("searchbox", { name: "Pesquisar" });

  await expect(filter).toHaveValue("zzz");
  await keepsValue(filter);
  const search = await finder(page);
  await search.fill("escala");
  await keepsValue(search);
});

async function keepsValue(field: Locator) {
  const value = await field.inputValue();
  const spot = await field.evaluate((input) => {
    const box = input.getBoundingClientRect();
    const style = getComputedStyle(input);
    const edge =
      Number.parseFloat(style.paddingRight) + Number.parseFloat(style.borderRightWidth);

    return { x: box.width - edge - 8, y: box.height / 2 };
  });

  await field.click({ position: spot });
  await expect(field).toHaveValue(value);
}

async function finder(page: Page) {
  const header = page.getByRole("banner");
  const search = header.getByRole("combobox", { name: "Buscar em todo o Atlas" });
  const opener = header.getByRole("button", { name: "Buscar no Atlas" });

  await opener.or(search).first().waitFor();
  await page
    .locator("#busca-global")
    .evaluate((sheet) =>
      Promise.allSettled(sheet.getAnimations().map((motion) => motion.finished)),
    );

  if (!(await search.isVisible())) {
    await opener.click();
  }

  await expect(search).toBeVisible();

  return search;
}
