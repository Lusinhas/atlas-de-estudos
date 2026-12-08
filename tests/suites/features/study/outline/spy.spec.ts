import { expect, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes";

test("o sumário marca a seção em leitura enquanto a página rola", async ({
  page,
  hasTouch,
}) => {
  test.skip(hasTouch, "No celular o sumário abre num menu.");
  await page.setViewportSize({ width: 1440, height: 700 });
  await page.goto(routes.estrategia);
  const outline = page.getByRole("navigation", { name: "Nesta estratégia" });
  const first = outline.getByRole("link", { name: "Ler a legenda" });
  const second = outline.getByRole("link", { name: "Comparar distâncias" });

  await expect(first).toHaveAttribute("aria-current", "location");
  await expect(second).not.toHaveAttribute("aria-current");

  await page.mouse.wheel(0, 4000);
  await expect(second).toHaveAttribute("aria-current", "location");
  await expect(first).not.toHaveAttribute("aria-current");

  await first.click();
  await expect(first).toHaveAttribute("aria-current", "location");
  await expect(page).toHaveURL(/#.+$/);
});

test("as caixas da leitura repetem o número do sumário", async ({ page }) => {
  await page.goto(routes.estrategia);
  const sections = page.locator("article.st-section");

  await expect(sections.locator(".sheet-number")).toHaveText(["1", "2"]);
  await expect(sections.locator("h2 .st-box-name")).toHaveText([
    "Ler a legenda",
    "Comparar distâncias",
  ]);
  await expect(page.locator(".st-headbox h1")).toHaveText("Interpretar um mapa");
  await expect(page.locator(".masthead")).toHaveCount(0);
});
