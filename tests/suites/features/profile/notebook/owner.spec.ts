import { expect, test } from "@playwright/test";
import { enter, studentSite } from "~/platform/accounts";
import { closeBrowser } from "~/platform/hosting";
import { erasure } from "./erasure";

test.use({ trace: "off", screenshot: "off", video: "off" });

test("outra conta na sessão recarrega a página em vez de apagar o caderno", async ({
  page,
}) => {
  const site = await studentSite();
  const refusal = { code: "OWNER_MISMATCH", message: "Esta aba usa outra conta." };

  try {
    await page.route(
      erasure,
      (route) => route.fulfill({ status: 409, json: { error: refusal } }),
      { times: 1 },
    );
    await enter(page, site.origin, site.first);
    await page.goto(`${site.origin}/conta/caderno`);
    await page.evaluate(() => Object.assign(window, { stale: true }));
    await page.getByRole("button", { name: "Apagar meu caderno" }).click();
    const dialog = page.getByRole("dialog", { name: "Apagar todo o seu caderno?" });
    const reloaded = page.waitForEvent("load");
    await dialog.getByRole("button", { name: "Apagar meu caderno" }).click();
    await reloaded;

    expect(await page.evaluate(() => "stale" in window)).toBe(false);
    await expect(
      page.getByRole("button", { name: "Apagar meu caderno" }),
    ).toBeVisible();
    await expect(dialog).toBeHidden();
  } finally {
    await closeBrowser(page, site);
  }
});
