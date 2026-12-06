import { expect, test } from "@playwright/test";

test("a busca do cabeçalho percorre as sugestões e fecha ao pressionar Escape", async ({
  page,
}) => {
  await page.route("**/api/search?*", (route) => route.fulfill({ json: {} }));
  await page.goto("/");
  const header = page.getByRole("banner");
  const search = header.getByRole("combobox", { name: "Buscar em todo o Atlas" });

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
  await expect(header.getByRole("button", { name: "Buscar no acervo" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(search).toBeFocused();
  await expect(search).toHaveAttribute("aria-expanded", "false");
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
    const search = page.getByRole("combobox", { name: "Buscar em todo o Atlas" });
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
  await page.route("**/app.js", async (route) => {
    await assets.promise;
    await route.continue();
  });

  try {
    await page.goto("/", { waitUntil: "commit" });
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
    await expect(page.getByRole("main").getByRole("status")).toHaveText(
      `Nenhum resultado para “${term}”. Experimente outro termo.`,
    );
  } finally {
    assets.resolve();
  }
});

test("a busca muda de espaçamento aos 691 pixels com ou sem ilustração", async ({
  page,
}) => {
  let available = false;
  await page.route("**/art/sections/search.png", (route) =>
    available
      ? route.fulfill({
          contentType: "image/svg+xml",
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"/>',
        })
      : route.fulfill({ status: 404, body: "" }),
  );
  await page.setViewportSize({ width: 690, height: 900 });
  await page.goto("/busca");

  await expect(page.locator(".hero-image")).toHaveCount(0);
  const copy = page.locator(".search-page .hero-copy");
  await expect(copy).toHaveCSS("padding", "21px");

  await page.setViewportSize({ width: 691, height: 900 });
  await expect(copy).toHaveCSS("padding", "25px");

  available = true;
  await page.reload();
  await expect(page.locator(".hero-image img")).toBeVisible();
  await expect(copy).toHaveCSS("padding", "25px");
});
