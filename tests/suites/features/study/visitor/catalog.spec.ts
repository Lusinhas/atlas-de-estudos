import { expect, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";

for (const [catalog, destination] of [
  [routes.treinos, routes.matematica],
  [routes.biblioteca, routes.curso],
]) {
  test(`Começar em ${catalog} abre a disciplina pelo texto e pela seta`, async ({
    page,
    hasTouch,
  }) => {
    for (const target of [":scope > span", ".icon"]) {
      await page.goto(catalog);
      const title = page.getByRole("link", { name: "Matemática", exact: true });
      const card = page.getByRole("article").filter({ has: title });
      const cue = card.locator(".st-item-cue");

      await expect(cue).toHaveText("Começar");
      await expect(card.getByRole("link")).toHaveCount(1);
      await cue.scrollIntoViewIfNeeded();
      const [x, y] = await cue.locator(target).evaluate((element) => {
        const box = element.getBoundingClientRect();

        return [box.left + box.width / 2, box.top + box.height / 2];
      });

      if (hasTouch) {
        await page.touchscreen.tap(x, y);
      } else {
        await page.mouse.click(x, y);
      }

      await expect(page).toHaveURL(destination);
    }
  });
}

test("o número da atividade abre a aula para o visitante", async ({ page }) => {
  await page.goto(routes.matematica);
  const stage = page.getByRole("region", { name: "Medição" });
  const link = stage.getByRole("link", { name: "Unidades do desenho" });

  await link.locator(".st-index").click();
  await expect(page).toHaveURL(routes.leitura);
});
