import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("a seção Sobre o Atlas dá acesso à autoria e às licenças", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
  const about = page.getByRole("region", { name: "Sobre o Atlas" });
  const question = about.locator("summary").filter({
    hasText: "Quem criou as ilustrações e as fontes do Atlas?",
  });
  const author = about.getByRole("link", { name: "Stickers no Flaticon" });
  const credits = about.getByRole("link", { name: "Obras e licenças" });
  const gap = await about.evaluate((section) => {
    const main = section.closest("main");
    if (!main) {
      throw new Error("A seção precisa estar no conteúdo principal.");
    }

    return main.getBoundingClientRect().bottom - section.getBoundingClientRect().bottom;
  });
  expect(gap).toBeGreaterThanOrEqual(16);
  expect(gap).toBeLessThanOrEqual(24);

  await expect(credits).toBeHidden();
  await question.focus();
  await page.keyboard.press("Enter");
  await expect(author).toBeVisible();
  await expect(author).toHaveAttribute(
    "href",
    "https://www.flaticon.com/authors/stickers",
  );

  await expect(credits).toHaveAttribute("href", "/art/credits.txt");
  await expect(about.getByRole("link", { name: "Inter", exact: true })).toHaveAttribute(
    "href",
    "/fonts/inter/OFL.txt",
  );
  await expect(about.getByRole("link", { name: "Atlas Incisa" })).toHaveAttribute(
    "href",
    "/fonts/incisa/OFL.txt",
  );
  await credits.focus();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/art\/credits\.txt$/);
  expect(await page.evaluate(() => document.characterSet)).toBe("UTF-8");
  await expect(page.locator("body")).toContainText("Ilustrações das páginas de estudo");
  await expect(page.locator("body")).toContainText(
    "Ilustrações de Stickers no Flaticon",
  );
  await expect(page.locator("body")).toContainText("SIL Open Font License");

  for (const font of ["inter", "incisa"]) {
    const license = await page.request.get(`/fonts/${font}/OFL.txt`);

    expect(license.status()).toBe(200);
    expect(await license.text()).toContain("SIL OPEN FONT LICENSE");
  }
});
