import { expect, test } from "@playwright/test";
import { notebookSite, type Site, seed } from "~/features/notebook/account/site";
import { admit, student } from "~/platform/accounts";
import { holdPull } from "~/platform/notebook";

test.describe.configure({ timeout: 90_000 });

let site: Site;

test.beforeAll(async () => {
  site = await notebookSite();
});

test.afterAll(() => site?.close());

test("a sincronização mostra o estado e apaga o caderno depois da confirmação", async ({
  page,
  context,
}) => {
  const { token } = await student(site);
  await admit(context, site, token);
  await page.goto(`${site.origin}/caderno`);
  await expect(
    page.getByRole("heading", { name: "Nenhum registro no caderno" }),
  ).toBeVisible();
  await seed(page, [
    {
      collection: "note",
      recordId: "nota:apagar",
      value: { title: "Nota para apagar", body: "Sai com o caderno." },
    },
  ]);

  await page.goto(`${site.origin}/caderno/sincronizacao`);
  const state = page.locator("#estado");
  await expect(state).toContainText("Sincronizado em tempo real.");

  await page.getByRole("button", { name: "Apagar meu caderno" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Apagar todo o caderno?" });
  await dialog.getByRole("button", { name: "Apagar meu caderno" }).click();
  await expect(page.getByText("Caderno apagado.").first()).toBeVisible();

  await page.goto(`${site.origin}/caderno`);
  await expect(
    page.getByRole("heading", { name: "Nenhum registro no caderno" }),
  ).toBeVisible();
  await expect(page.getByText("Nota para apagar")).toHaveCount(0);
});

test("sem conexão a sincronização avisa uma vez e só oferece a troca com rede", async ({
  page,
  context,
}) => {
  const { token } = await student(site);
  await admit(context, site, token);
  await page.goto(`${site.origin}/caderno/sincronizacao`);
  const state = page.locator("#estado");
  const button = state.getByRole("button", { name: "Sincronizar agora" });
  await expect(state).toContainText("Sincronizado em tempo real.");

  await context.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event("offline")));
  await expect(state).toContainText("Sem conexão. As mudanças serão enviadas depois.");
  const notices = page.getByText(/^Sem conexão\. As mudanças/u);
  await expect(notices.locator("visible=true")).toHaveCount(1);
  await expect(page.locator(".nb-sync")).toHaveCount(0);
  await expect(button).toBeDisabled();

  const release = await holdPull(page);
  await context.setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(button).toBeEnabled();
  await button.click();
  await expect(button).toHaveAttribute("aria-busy", "true");

  release();
  await expect(button).not.toHaveAttribute("aria-busy", /./u);
  await expect(state).toContainText("Sincronizado");
});
