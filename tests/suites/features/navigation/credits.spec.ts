import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("a seção Sobre o Atlas dá acesso à autoria e às licenças", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Rodapé" })).toHaveCount(0);
  const about = page.getByRole("region", { name: "Sobre o Atlas" });
  const question = about.locator("summary").filter({
    hasText: "Quem criou as ilustrações e as fontes do Atlas?",
  });
  const author = about.getByRole("link", { name: "Stickers no Flaticon" });
  const credits = about.getByRole("link", { name: "Obras e licenças" });
  await expect(credits).toBeHidden();
  await question.focus();
  await page.keyboard.press("Enter");
  await expect(author).toBeVisible();
  await expect(author).toHaveAttribute(
    "href",
    "https://www.flaticon.com/authors/stickers",
  );

  await expect(credits).toHaveAttribute("href", "/art/credits.txt");
  await expect(
    about.getByRole("link", { name: "Instrument Sans", exact: true }),
  ).toHaveAttribute("href", "/fonts/instrument/OFL.txt");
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

  for (const font of ["instrument", "incisa"]) {
    const license = await page.request.get(`/fonts/${font}/OFL.txt`);

    expect(license.status()).toBe(200);
    expect(await license.text()).toContain("SIL OPEN FONT LICENSE");
  }
});
