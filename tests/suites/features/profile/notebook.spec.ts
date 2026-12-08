import { expect, type Page, test } from "@playwright/test";
import { enter, studentSite } from "~/features/identity/fixture";
import { closeBrowser } from "~/platform/hosting";

test.use({ trace: "off", screenshot: "off", video: "off" });

const erasure = /\/api\/notebook\?client=/;

test("apagar o caderno pede confirmação, começa em Cancelar e chama a API da conta", async ({
  page,
}) => {
  const site = await studentSite();
  const calls: string[] = [];
  const owners: string[] = [];

  try {
    await page.route(erasure, async (route) => {
      calls.push(route.request().method());
      owners.push(route.request().headers()["x-atlas-student"] ?? "");
      await route.fulfill({ json: { ok: true } });
    });
    await enter(page, site.origin, site.first);
    await page.goto(`${site.origin}/conta/caderno`);
    const open = page.getByRole("button", { name: "Apagar meu caderno" });
    const dialog = page.getByRole("dialog", { name: "Apagar todo o seu caderno?" });

    await open.click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Cancelar" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
    expect(calls).toEqual([]);

    await open.click();
    await dialog.getByRole("button", { name: "Apagar meu caderno" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.locator(".toast")).toContainText("Seu caderno foi apagado.");
    expect(calls).toEqual(["DELETE"]);
    expect(owners).toEqual([await page.locator("html").getAttribute("data-student")]);
  } finally {
    await closeBrowser(page, site);
  }
});

test("uma recusa ao apagar o caderno fica na janela e permite tentar de novo", async ({
  page,
}) => {
  const site = await studentSite();

  try {
    await page.route(
      erasure,
      (route) =>
        route.fulfill({
          status: 503,
          json: { error: { code: "UNAVAILABLE", message: "Tente mais tarde." } },
        }),
      { times: 1 },
    );
    await enter(page, site.origin, site.first);
    await page.goto(`${site.origin}/conta/caderno`);
    await page.getByRole("button", { name: "Apagar meu caderno" }).click();
    const dialog = page.getByRole("dialog", { name: "Apagar todo o seu caderno?" });
    const confirm = dialog.getByRole("button", { name: "Apagar meu caderno" });

    await confirm.click();
    await expect(dialog.getByRole("alert")).toHaveText("Tente mais tarde.");
    await expect(dialog).toBeVisible();
    await expect(confirm).not.toHaveAttribute("aria-disabled");
    await expectNoVault(page);
  } finally {
    await closeBrowser(page, site);
  }
});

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

async function expectNoVault(page: Page) {
  for (const path of ["/conta", "/conta/seguranca", "/conta/caderno"]) {
    await page.goto(new URL(path, page.url()).href);
    await expect(page.getByRole("main")).not.toContainText(
      /cofre|Sincronizar aparelhos/i,
    );
  }
}
