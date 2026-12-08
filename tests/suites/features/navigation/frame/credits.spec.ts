import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("o menu Mais leva aos créditos e à documentação sem JavaScript", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/aulas");
  await expect(page.getByRole("contentinfo")).toHaveCount(0);

  if (hasTouch) {
    await page.getByRole("button", { name: "Abrir menu" }).press("Enter");
  }

  const more = page.locator("#secoes").getByRole("button", { name: "Mais" });
  const about = page.getByRole("navigation", { name: "Sobre o Atlas" });
  await more.press("Enter");
  await expect(about).toBeVisible();
  await expect(
    about.getByRole("link", { name: "Documentação da API" }),
  ).toHaveAttribute("href", "/api/docs");

  await page.keyboard.press("Escape");
  await expect(about).toBeHidden();
  if (!hasTouch) {
    await expect(more).toBeFocused();
  }

  await more.press("Enter");
  const credits = about.getByRole("link", { name: "Créditos das artes" });
  await credits.press("Enter");
  await expect(page).toHaveURL(/\/#sobre-o-atlas$/u);
  const region = page.getByRole("region", { name: "Sobre o Atlas" });
  await expect(region).toBeVisible();
  await region
    .locator("summary")
    .filter({ hasText: "Quem criou as ilustrações, as fontes e os ícones do Atlas?" })
    .click();
  await expect(
    region.getByRole("link", { name: "Ver créditos das artes" }),
  ).toHaveAttribute("href", "/art/credits.txt");
});

test("a seção Sobre o Atlas dá acesso à autoria e às licenças", async ({ page }) => {
  await page.goto("/");
  const about = page.getByRole("region", { name: "Sobre o Atlas" });
  const question = about.locator("summary").filter({
    hasText: "Quem criou as ilustrações, as fontes e os ícones do Atlas?",
  });
  const author = about.getByRole("link", { name: "Stickers no Flaticon" });
  const credits = about.getByRole("link", { name: "Ver créditos das artes" });
  await expect(credits).toBeHidden();
  await question.focus();
  await page.keyboard.press("Enter");
  await expect(author).toBeVisible();
  await expect(author).toHaveAttribute(
    "href",
    "https://www.flaticon.com/authors/stickers",
  );

  await expect(credits).toHaveAttribute("href", "/art/credits.txt");
  for (const [name, family] of [
    ["Instrument Sans", "instrument"],
    ["Schibsted Grotesk", "schibsted"],
  ]) {
    await expect(about.getByRole("link", { name, exact: true })).toHaveAttribute(
      "href",
      `/fonts/${family}/OFL.txt`,
    );
  }
  await credits.focus();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/art\/credits\.txt$/);
  expect(await page.evaluate(() => document.characterSet)).toBe("UTF-8");
  await expect(page.locator("body")).toContainText("Ilustrações das páginas de estudo");
  await expect(page.locator("body")).toContainText(
    "Ilustrações de Stickers no Flaticon",
  );
  await expect(page.locator("body")).toContainText("SIL Open Font License");

  for (const font of ["instrument", "schibsted"]) {
    const license = await page.request.get(`/fonts/${font}/OFL.txt`);

    expect(license.status()).toBe(200);
    expect(await license.text()).toContain("SIL OPEN FONT LICENSE");
  }

  await expect(page.locator("body")).toContainText("Apache License 2.0");
  const icons = await page.request.get("/icons/LICENSE.txt");

  expect(icons.status()).toBe(200);
  expect(await icons.text()).toContain("Apache License");
});
