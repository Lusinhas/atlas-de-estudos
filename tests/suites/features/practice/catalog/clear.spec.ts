import { expect, type Locator, type Page, test } from "@playwright/test";

const catalogs = [
  "/aulas",
  "/questoes",
  "/provas",
  "/redacoes",
  "/redacoes/modelos",
  "/redacoes/repertorios",
];

const applied: Record<string, string> = {
  "/questoes": "?anos=2026",
  "/provas": "?anos=2026",
  "/redacoes": "?anos=2026",
  "/redacoes/modelos": "?busca=Atlas",
  "/redacoes/repertorios": "?busca=Atlas",
};

const removable: Record<string, [query: string, facet: string]> = {
  "/aulas": ["?formato=base", "Formato"],
  "/provas": ["?anos=2026", "Ano"],
};

function holder(clear: Locator) {
  return clear.locator("xpath=ancestor-or-self::*[@data-clear][1]");
}

function visibleClear(page: Page) {
  return page
    .locator("form[data-filters]")
    .getByRole("link", { name: "Limpar filtros" })
    .filter({ visible: true });
}

async function sharedBar(page: Page) {
  const form = page.locator("form[data-filters]");

  return (await form.getAttribute("data-filter-bar")) !== null;
}

test("o botão de limpar aparece ao editar cada catálogo e anima apenas na entrada", async ({
  page,
}, { project }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });

  for (const path of catalogs) {
    await test.step(path, async () => {
      await page.goto(path);
      if (project.name === "celular" && (await sharedBar(page))) {
        return;
      }

      const form = page.locator("form[data-filters]");
      const input = form.getByRole("searchbox", { name: "Pesquisar" });
      const clear = form.getByText("Limpar filtros", { exact: true });
      await expect(clear).toBeHidden();
      expect(await clear.boundingBox()).toBeNull();
      await expect(visibleClear(page)).toHaveCount(0);

      const events = await holder(clear).evaluateHandle((node) => {
        const started: string[] = [];
        node.addEventListener("animationstart", (event) => {
          started.push((event as AnimationEvent).animationName);
        });
        return started;
      });

      await input.fill("Atlas");
      await expect(clear).toBeVisible();
      await expect.poll(() => events.jsonValue()).toEqual(["filters-enter"]);
      await clear.focus();
      await expect(clear).toBeFocused();

      await input.fill("Atlas de estudos");
      await expect(clear).toBeVisible();
      expect(await events.jsonValue()).toEqual(["filters-enter"]);
      await input.fill("");
      await expect(clear).toBeHidden();
      await events.dispose();
    });
  }
});

test("no celular, Limpar filtros fecha a linha de filtros aplicados", async ({ page }, {
  project,
}) => {
  test.skip(project.name !== "celular", "No computador, o link fica na barra.");

  for (const [path, query] of Object.entries(applied)) {
    await test.step(path, async () => {
      await page.goto(`${path}${query}`);
      const search = page.getByRole("searchbox", { name: "Pesquisar" });
      const clear = visibleClear(page);

      await expect(clear).toHaveClass(/filters-reset/);
      await clear.click();
      await expect(page).toHaveURL((url) => url.pathname === path && !url.search);
      await expect(search).toBeFocused();
      await expect(visibleClear(page)).toHaveCount(0);
    });
  }
});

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
