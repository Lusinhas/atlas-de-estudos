import { expect, test } from "../../inputs/browser";

import { headerGeometry } from "./geometry";

test("as abas mantêm texto e ícones centrados e a busca alinha as ações", async ({
  page,
  isMobile,
}) => {
  await page.goto("/aulas");
  await page.locator(".tabRail[data-painted]").waitFor();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const original = await headerGeometry(page);

  expect(original.tabs).toHaveLength(6);

  for (const { face, icon, text, depth } of original.tabs) {
    expect(depth).toBe(2);
    expect(Math.abs(face - icon)).toBeLessThanOrEqual(0.6);
    expect(Math.abs(face - text)).toBeLessThanOrEqual(0.6);
  }

  expect(original.depth).toBe(2);
  expect(original.face).toBe(40);
  expect(Math.abs(original.spaceAbove - original.spaceBelow)).toBeLessThanOrEqual(0.6);
  expect(Math.abs(original.spaceAbove - 7)).toBeLessThanOrEqual(0.6);
  expect(Math.abs(original.band - original.selected)).toBeLessThanOrEqual(0.6);
  expect(Math.abs(original.field - original.magnifier)).toBeLessThanOrEqual(0.6);
  const { heights } = original;
  expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(1);

  if (!isMobile) {
    for (const center of original.actions) {
      expect(Math.abs(center - original.field)).toBeLessThanOrEqual(0.6);
    }

    expect(Math.abs(original.gaps[0] - original.gaps[1])).toBeLessThanOrEqual(1);
  }

  const tab = page
    .getByRole("navigation", { name: "Seções de estudo" })
    .getByRole("link", { name: "Aulas" });
  await page.keyboard.press("Tab");
  await tab.focus();
  await expect(tab).toBeFocused();
  await expect(tab).toHaveCSS("outline-style", "none");
});

test("as abas e o botão de sincronização levantam e cedem à pressão", async ({
  page,
  isMobile,
}, info) => {
  info.skip(isMobile, "Este gesto usa passagem do mouse.");
  await page.goto("/");
  const banner = page.getByRole("banner");
  await banner.locator(".tabRail[data-painted]").waitFor();
  await page.evaluate(() => document.fonts.ready);

  for (const name of ["Sincronizar aparelhos", "Aulas", "Início"]) {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const button = banner.getByRole("link", { name, exact: true });
    const label = button.locator("span").first();
    const top = () => label.evaluate((el) => el.getBoundingClientRect().top);
    const resting = await top();

    await page.keyboard.press("Tab");
    await button.focus();
    await expect.poll(top).toBeCloseTo(resting - 1, 1);
    await button.blur();
    await expect.poll(top).toBeCloseTo(resting, 1);
    await button.hover();
    await expect.poll(top).toBeCloseTo(resting - 1, 1);
    await page.mouse.down();
    await expect.poll(top).toBeCloseTo(resting + 1, 1);
    await page.mouse.move(0, 0);
    await page.mouse.up();
    await button.blur();
    await expect.poll(top).toBeCloseTo(resting, 1);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await button.hover();
    await expect.poll(top).toBeCloseTo(resting, 1);
    await page.mouse.move(0, 0);
  }
});

test("o cabeçalho dá acesso à área editorial", async ({ page }) => {
  await page.goto("/");
  const editorial = page.getByRole("banner").getByRole("link", {
    name: "Área editorial",
  });
  await expect(editorial).toHaveAttribute("href", "/admin");
  await expect(editorial).toBeVisible();
  await expect(page.locator('footer a[href="/admin"]')).toHaveCount(0);
  await editorial.click();
  await expect(page.getByRole("heading", { name: "Acesso da equipe" })).toBeVisible();
});
