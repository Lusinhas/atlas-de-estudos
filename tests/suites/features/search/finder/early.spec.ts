import { expect, test } from "@playwright/test";
import { finder, keepsValue } from "./field";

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
