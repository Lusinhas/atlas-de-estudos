import { expect, type Locator, type Page, test } from "@playwright/test";
import { catalogs, holder, sharedBar, visibleClear } from "./controls";

const removable: Record<string, [query: string, facet: string]> = {
  "/aulas": ["?formato=base", "Formato"],
  "/provas": ["?anos=2026", "Ano"],
};

test.describe("filtros com formulário nativo", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "reduce" });

  test("sem scripts é possível limpar filtros aplicados ou um rascunho com movimento reduzido", async ({
    page,
  }, { project }) => {
    for (const path of catalogs) {
      await test.step(path, async () => {
        await page.goto(`${path}?busca=Atlas`);
        if (project.name === "celular" && (await sharedBar(page))) {
          await chipReset(page, path);
          return;
        }

        const form = page.locator("form[data-filters]");
        const input = form.getByRole("searchbox", { name: "Pesquisar" });
        const clear = form.getByRole("link", { name: "Limpar filtros" });
        await expect(clear).toBeVisible();
        await input.fill("");
        await expect(clear).toBeVisible();
        await expect(holder(clear)).toHaveCSS("animation-name", "none");
        await clear.click();
        expect(new URL(page.url()).pathname).toBe(path);
        expect(new URL(page.url()).search).toBe("");

        await expect(clear).toHaveCount(0);
        await input.fill("Rascunho");
        await expect(clear).toBeVisible();
        await expect(holder(clear)).toHaveCSS("animation-name", "none");
        await input.fill("");
        await expect(clear).toHaveCount(0);
        await removeFilter(page, form, clear, path);
      });
    }
  });
});

async function removeFilter(page: Page, form: Locator, clear: Locator, path: string) {
  const filter = removable[path];

  if (!filter) {
    return;
  }

  const [query, facet] = filter;
  await page.goto(`${path}${query}`);
  await expect(clear).toBeVisible();
  await form
    .locator(`a[aria-label^="Remover filtro ${facet}"]:visible`)
    .first()
    .click();
  await expect(page).toHaveURL((url) => url.pathname === path && !url.search);
  await expect(clear).toHaveCount(0);
}

async function chipReset(page: Page, path: string) {
  const clear = visibleClear(page);

  await expect(clear).toHaveClass(/filters-reset/);
  await expect(clear).toHaveCSS("animation-name", "none");
  await clear.click();
  expect(new URL(page.url()).pathname).toBe(path);
  expect(new URL(page.url()).search).toBe("");
  await expect(visibleClear(page)).toHaveCount(0);
}
