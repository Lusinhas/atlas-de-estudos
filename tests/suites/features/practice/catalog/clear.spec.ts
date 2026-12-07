import { expect, test } from "@playwright/test";

const catalogs = [
  "/aulas",
  "/questoes",
  "/provas",
  "/redacoes",
  "/redacoes/modelos",
  "/redacoes/repertorios",
];

test("o botão de limpar aparece ao editar cada catálogo e anima apenas na entrada", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });

  for (const path of catalogs) {
    await test.step(path, async () => {
      await page.goto(path);
      const form = page.locator("form[data-filters]");
      const input = form.getByRole("searchbox", { name: "Pesquisar" });
      const clear = form.getByText("Limpar filtros", { exact: true });
      await expect(clear).toBeHidden();
      expect(await clear.boundingBox()).toBeNull();
      await expect(form.getByRole("link", { name: "Limpar filtros" })).toHaveCount(0);

      const events = await clear.evaluateHandle((link) => {
        const started: string[] = [];
        link.addEventListener("animationstart", (event) => {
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

test.describe("filtros com formulário nativo", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "reduce" });

  test("sem scripts é possível limpar filtros aplicados ou um rascunho com movimento reduzido", async ({
    page,
  }) => {
    for (const path of catalogs) {
      await test.step(path, async () => {
        await page.goto(`${path}?busca=Atlas`);
        const form = page.locator("form[data-filters]");
        const input = form.getByRole("searchbox", { name: "Pesquisar" });
        const clear = form.getByRole("link", { name: "Limpar filtros" });
        await expect(clear).toBeVisible();
        await input.fill("");
        await expect(clear).toBeVisible();
        await expect(clear).toHaveCSS("animation-name", "none");
        await clear.click();
        expect(new URL(page.url()).pathname).toBe(path);
        expect(new URL(page.url()).search).toBe("");

        await expect(clear).toHaveCount(0);
        await input.fill("Rascunho");
        await expect(clear).toBeVisible();
        await expect(clear).toHaveCSS("animation-name", "none");
        await input.fill("");
        if (path === "/aulas") {
          const format = form.getByRole("combobox", { name: "Formato" });
          await format.selectOption({ index: 1 });
          await expect(clear).toBeVisible();
          await format.selectOption("");
          await expect(clear).toHaveCount(0);
        }

        if (path === "/provas") {
          await form
            .getByRole("button", { name: /^(Instituições|Filtros)/ })
            .filter({ visible: true })
            .click();
          const institution = form.getByRole("checkbox").first();
          await institution.check();
          await expect(clear).toBeVisible();
          await institution.uncheck();
          await expect(clear).toHaveCount(0);
        }
      });
    }
  });
});
