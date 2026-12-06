import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("a seção Sobre o Atlas dá acesso à autoria e às licenças", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
  const about = page.getByRole("region", { name: "Sobre o Atlas" });
  const author = about.getByRole("link", {
    name: "Ilustrações de Stickers no Flaticon",
  });
  const credits = about.getByRole("link", { name: "Obras e licenças" });
  const end = await about.evaluate((section) => ({
    card: section.getBoundingClientRect().bottom,
    main: section.closest("main")?.getBoundingClientRect().bottom,
  }));
  expect(end.card).toBe(end.main);

  await expect(author).toBeVisible();
  await expect(author).toHaveAttribute(
    "href",
    "https://www.flaticon.com/authors/stickers",
  );

  await expect(credits).toHaveAttribute("href", "/art/credits.txt");
  await credits.focus();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/art\/credits\.txt$/);
  await expect(page.locator("body")).toContainText("Stickers no Flaticon");
  await expect(page.locator("body")).toContainText("SIL Open Font License");

  for (const font of ["inter", "incisa"]) {
    const license = await page.request.get(`/fonts/${font}/OFL.txt`);

    expect(license.status()).toBe(200);
    expect(await license.text()).toContain("SIL OPEN FONT LICENSE");
  }
});
