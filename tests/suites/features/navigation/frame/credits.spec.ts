import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

const authorship = "Quem criou as ilustrações, as fontes e os ícones do Atlas?";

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
  await region.locator("summary").filter({ hasText: authorship }).click();
  await expect(
    region.getByRole("link", { name: "Ver todas as licenças" }),
  ).toHaveAttribute("href", "/licenses.txt");
});

test("a seção Sobre o Atlas dá acesso à autoria e às licenças", async ({ page }) => {
  await page.goto("/");
  const about = page.getByRole("region", { name: "Sobre o Atlas" });
  const question = about.locator("summary").filter({ hasText: authorship });
  const licenses = about.getByRole("link", { name: "Ver todas as licenças" });
  await expect(licenses).toBeHidden();
  await question.focus();
  await page.keyboard.press("Enter");
  await expect(about).toContainText("desenhadas pelo próprio Atlas");
  await expect(about).not.toContainText("Flaticon");
  await expect(
    about.getByRole("link", { name: "ícones do IBM Carbon" }),
  ).toHaveAttribute("href", "/icons/LICENSE.txt");
  for (const [name, family] of [
    ["Plus Jakarta Sans", "jakarta"],
    ["Instrument Sans", "instrument"],
    ["Schibsted Grotesk", "schibsted"],
  ]) {
    await expect(about.getByRole("link", { name, exact: true })).toHaveAttribute(
      "href",
      `/fonts/${family}/OFL.txt`,
    );
  }

  await expect(licenses).toHaveAttribute("href", "/licenses.txt");
  await licenses.focus();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/licenses\.txt$/);
  expect(await page.evaluate(() => document.characterSet)).toBe("UTF-8");
  const body = page.locator("body");
  await expect(body).toContainText("Ilustrações e objetos 3D");
  await expect(body).toContainText("Instrument Sans · /fonts/instrument/OFL.txt");
  await expect(body).toContainText("Ícones IBM Carbon");
  await expect(body).not.toContainText("Flaticon");

  await expect(body).toContainText("Plus Jakarta Sans · /fonts/jakarta/OFL.txt");
  for (const font of ["instrument", "schibsted", "jakarta"]) {
    const license = await page.request.get(`/fonts/${font}/OFL.txt`);

    expect(license.status()).toBe(200);
    expect(await license.text()).toContain("SIL OPEN FONT LICENSE");
  }

  const icons = await page.request.get("/icons/LICENSE.txt");

  expect(icons.status()).toBe(200);
  expect(await icons.text()).toContain("Apache License");
  expect((await page.request.get("/art/credits.txt")).status()).toBe(404);
});
