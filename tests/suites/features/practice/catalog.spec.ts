import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("o catálogo preserva a busca global e normaliza os filtros nativos", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/questoes");

  const search = page.getByRole("combobox", { name: "Buscar em todo o Atlas" });
  await search.focus();
  await expect(page.getByRole("option", { name: /Biblioteca de aulas/ })).toBeVisible();
  await search.press("Escape");

  const main = page.getByRole("main");
  await main.getByRole("searchbox", { name: "Pesquisar" }).fill("  razão  ");
  await main.getByRole("button", { name: "Buscar questões" }).click();

  await expect(page).toHaveURL(/\/questoes\?busca=raz%C3%A3o$/);
  await expect(main.getByRole("link", { name: /Resolver/ })).toBeVisible();
  expect(errors).toEqual([]);
});
