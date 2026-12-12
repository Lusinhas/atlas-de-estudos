import { expect, test } from "@playwright/test";
import { catalogs, holder, sharedBar, visibleClear } from "./controls";

const applied: Record<string, string> = {
  "/questoes": "?anos=2026&busca=Atlas",
  "/provas": "?anos=2026&busca=Atlas",
  "/redacoes": "?anos=2026&busca=Atlas",
  "/redacoes/modelos": "?busca=Atlas",
  "/redacoes/repertorios": "?busca=Atlas",
};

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
