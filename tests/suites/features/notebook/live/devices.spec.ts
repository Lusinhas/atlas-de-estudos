import { type BrowserContext, expect, test } from "@playwright/test";
import { notebookSite, type Site } from "~/features/notebook/account/site";
import { admit, student } from "~/platform/accounts";

test.describe.configure({ timeout: 120_000 });

async function device(context: BrowserContext, site: Site, token: string) {
  await admit(context, site, token);

  const page = await context.newPage();
  await page.goto(`${site.origin}/caderno`);
  await expect(page.locator("[data-sync-status]")).toHaveText(
    "Sincronizado em tempo real.",
  );
  await expect(page.locator("[data-sync-status]")).toBeHidden();

  return page;
}

test("dois aparelhos da mesma conta veem as mudanças um do outro sem recarregar", async ({
  browser,
}) => {
  const site = await notebookSite();
  const contexts = await Promise.all([browser.newContext(), browser.newContext()]);

  try {
    const { token } = await student(site);
    const [first, second] = await Promise.all(
      contexts.map((context) => device(context, site, token)),
    );

    await first.getByRole("button", { name: "Nova anotação" }).click();
    await first.getByRole("textbox", { name: "Título", exact: true }).fill("Sincronia");
    await first
      .getByRole("textbox", { name: "Anotação", exact: true })
      .fill("Escrita no primeiro aparelho.");
    await first.getByRole("button", { name: "Salvar anotação" }).click();

    const arrived = second
      .getByRole("article")
      .filter({ hasText: "Escrita no primeiro" });
    await expect(arrived).toBeVisible({ timeout: 5_000 });

    await arrived.getByRole("button", { name: "Remover registro" }).click();
    await second
      .getByRole("alertdialog")
      .getByRole("button", { name: "Remover registro" })
      .click();
    await expect(
      first.getByRole("article").filter({ hasText: "Escrita no primeiro" }),
    ).toHaveCount(0, { timeout: 5_000 });
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
    await site.close();
  }
});

test("sem conexão a mudança espera na fila e sai quando a rede volta", async ({
  browser,
}) => {
  const site = await notebookSite();
  const contexts = await Promise.all([browser.newContext(), browser.newContext()]);

  try {
    const { token } = await student(site);
    const [first, second] = await Promise.all(
      contexts.map((context) => device(context, site, token)),
    );

    await contexts[0].setOffline(true);
    await first.getByRole("button", { name: "Nova anotação" }).click();
    await first.getByRole("textbox", { name: "Título", exact: true }).fill("Na fila");
    await first
      .getByRole("textbox", { name: "Anotação", exact: true })
      .fill("Guardada sem conexão.");
    await first.getByRole("button", { name: "Salvar anotação" }).click();
    await expect(first.locator(".nb-sync")).toHaveText(
      "Sem conexão. As mudanças serão enviadas depois.",
    );

    await contexts[0].setOffline(false);
    await expect(
      second.getByRole("article").filter({ hasText: "Guardada sem conexão." }),
    ).toBeVisible({ timeout: 15_000 });
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
    await site.close();
  }
});
