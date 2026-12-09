import { expect, test } from "@playwright/test";
import { notebookSite, type Site, seed } from "~/features/notebook/account/site";
import { admit, student } from "~/platform/accounts";
import { question } from "~/platform/fixtures";

test.describe.configure({ timeout: 90_000 });

let site: Site;

test.beforeAll(async () => {
  site = await notebookSite();
});

test.afterAll(() => site?.close());

test("o registro abre pela linha inteira e a remoção fica separada", async ({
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
      recordId: "question:escala",
      value: {
        body: "Conferir a escala antes de dividir.",
        href: `/questoes/${question}`,
        anchorLabel: "Razão entre vinte e dez",
      },
    },
  ]);
  await page.reload();

  const row = page.getByRole("article").filter({ hasText: "Conferir a escala" });
  const open = row.getByRole("link", {
    name: "Abrir conteúdo: Razão entre vinte e dez",
  });
  const remove = row.getByRole("button", { name: "Remover registro" });
  await expect(open).toHaveAttribute("href", `/questoes/${question}`);
  await expect(remove.locator("xpath=ancestor::a")).toHaveCount(0);

  const [link, button] = await Promise.all(
    [open, remove].map((item) => item.evaluate((node) => node.getBoundingClientRect())),
  );
  const apart = Math.max(button.left - link.right, button.top - link.bottom);
  expect(apart).toBeGreaterThanOrEqual(12);

  await row.click({ position: { x: 120, y: 24 } });
  await expect(page).toHaveURL(new RegExp(`/questoes/${question}$`));
});
