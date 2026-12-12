import { expect } from "@playwright/test";
import { test } from "~/platform/hosting/site";

test.use({ accessRequired: true });

test("a barra preserva a seção escolhida e recupera o foco ao fechar a entrada", async ({
  page,
  site,
  hasTouch,
}) => {
  await page.goto(site.origin);
  const header = page.getByRole("banner");
  const trigger = header.getByRole("button", { name: "Estudar", exact: true });
  const link = header.getByRole("link", { name: "Simulados" });
  if (hasTouch) {
    await trigger.tap();
    await expect(page.locator("#estudar")).toBeVisible();
    await link.tap();
  } else {
    await expect(header.getByRole("navigation").getByRole("link")).toHaveCount(6);
    await link.press("Enter");
  }
  await expect(page.locator("#estudar")).toBeHidden();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page).toHaveURL(`${site.origin}/?acesso=entrar&next=%2Fsimulados`);
  await page.keyboard.press("Escape");
  await expect(hasTouch ? trigger : link).toBeFocused();
  await expect(page).toHaveURL(`${site.origin}/`);
});

test("em telas estreitas os atalhos ficam no menu e a barra não cobre o destino", async ({
  page,
  site,
}) => {
  await page.setViewportSize({ width: 320, height: 540 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(site.origin);
  const menu = page.locator("#estudar");
  await page.getByRole("button", { name: "Estudar", exact: true }).click();
  await expect(menu.getByRole("link", { name: "Perguntas frequentes" })).toBeVisible();
  await menu.getByRole("link", { name: "Como funciona" }).click();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(`${site.origin}/#plataforma`);
  const bar = page.getByRole("banner");
  const section = page.getByRole("heading", { name: "Seções de estudo" });
  await expect(section).toBeInViewport();
  const bottom = await bar.evaluate((el) => el.getBoundingClientRect().bottom);
  expect(
    await section.evaluate((el) => el.getBoundingClientRect().top),
  ).toBeGreaterThanOrEqual(bottom);
});
