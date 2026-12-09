import { expect, test } from "@playwright/test";
import { notebookSite, type Site, seed } from "~/features/notebook/account/site";
import { admit, student } from "~/platform/accounts";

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
  await expect(state).toContainText("Sincronizado em tempo real");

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
