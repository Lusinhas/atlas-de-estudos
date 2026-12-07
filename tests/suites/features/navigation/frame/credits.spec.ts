import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("o rodapé abre e fecha os créditos pelo teclado sem JavaScript", async ({
  page,
}) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  const links = footer.getByRole("navigation", { name: "Rodapé" });
  const about = footer.getByRole("navigation", { name: "Sobre o Atlas" });
  await expect(links.getByRole("link", { name: "Aulas" })).toHaveAttribute(
    "href",
    "/aulas",
  );
  await expect(links.getByRole("link", { name: "Meu caderno" })).toHaveAttribute(
    "href",
    "/caderno",
  );
  const credits = about.getByRole("button", { name: "Créditos das artes" });
  const dialog = footer.getByRole("dialog", { name: "Créditos das ilustrações" });
  await credits.press("Enter");
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS("opacity", "1");
  await expect(
    dialog.getByRole("link", { name: "Consultar obras e licenças" }),
  ).toHaveAttribute("href", "/art/credits.txt");
  await expect(
    dialog.getByRole("link", { name: "Stickers no Flaticon" }),
  ).toHaveAttribute("href", "https://www.flaticon.com/authors/stickers");

  const close = dialog.getByRole("button", { name: "Fechar créditos" });
  await close.focus();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(credits).toBeFocused();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await credits.press("Enter");
  await expect(dialog).toHaveCSS("transition-duration", /^0s(, 0s)*$/);
  await close.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(credits).toBeFocused();
});

test("a seção Sobre o Atlas dá acesso à autoria e às licenças", async ({ page }) => {
  await page.goto("/");
  const about = page.getByRole("region", { name: "Sobre o Atlas" });
  const question = about.locator("summary").filter({
    hasText: "Quem criou as ilustrações, as fontes e os ícones do Atlas?",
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
