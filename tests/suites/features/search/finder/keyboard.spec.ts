import { expect, test } from "@playwright/test";
import { finder } from "./field";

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
  const field = page.locator("#busca-global input[name=busca]");
  await search.press("Escape");
  await expect(field).toHaveAttribute("aria-expanded", "false");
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
    await expect(field).toHaveValue("sem correspondência");
  }
});

test("os dados de cada sugestão ficam separados por pontos", async ({ page }) => {
  await page.goto("/");
  const search = await finder(page);

  await search.fill("unidades");
  const option = page.getByRole("option", { name: /Unidades do desenho/ });
  const facts = option.locator("small.meta > span");

  await expect(option).toBeVisible();
  expect(await facts.count()).toBeGreaterThan(1);
  expect(
    await facts.nth(1).evaluate((fact) => getComputedStyle(fact, "::before").content),
  ).toContain("·");
});
