import { expect, type Page, test } from "@playwright/test";
import {
  patchIdentity,
  signInMember,
  standard,
} from "~/features/brand/support/identity";
import { closeBrowser, fixture } from "~/platform/hosting";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("o editor não vê nem abre a identidade do site", async ({ page }) => {
  test.setTimeout(70_000);
  const site = await fixture(0, false, true);

  try {
    await signInMember(page, site, "editor");
    expect((await page.goto(`${site.origin}/admin/identidade`))?.status()).toBe(403);
    await page.goto(`${site.origin}/admin`);
    const menu = page.locator('nav[aria-label="Área editorial"]');
    await expect(menu.locator('a[href="/admin"]')).toHaveCount(1);
    await expect(menu.locator('a[href="/admin/identidade"]')).toHaveCount(0);

    expect((await page.request.get(`${site.origin}/api/admin/site`)).status()).toBe(
      403,
    );
    const change = await patchIdentity(page, site.origin, { name: "Outro nome" });
    expect(change.status()).toBe(403);
    expect(await publicName(page, site.origin)).toBe(standard.name);
  } finally {
    await closeBrowser(page, site);
  }
});

test("o estudante e o visitante não chegam à identidade do site", async ({ page }) => {
  test.setTimeout(70_000);
  const site = await fixture(0, false, true);

  try {
    await page.goto(`${site.origin}/admin/identidade`);
    await expect(page).toHaveURL(`${site.origin}/?acesso=entrar`);
    await expect(page.getByRole("dialog", { name: "Entrar no Atlas" })).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Nome e ícone do site" }),
    ).toHaveCount(0);

    await signInMember(page, site, "student");
    expect((await page.goto(`${site.origin}/admin/identidade`))?.status()).toBe(403);
    expect((await page.request.get(`${site.origin}/api/admin/site`)).status()).toBe(
      403,
    );
    expect(await publicName(page, site.origin)).toBe(standard.name);
  } finally {
    await closeBrowser(page, site);
  }
});

async function publicName(page: Page, origin: string) {
  return (await (await page.request.get(`${origin}/api/site`)).json()).name;
}
