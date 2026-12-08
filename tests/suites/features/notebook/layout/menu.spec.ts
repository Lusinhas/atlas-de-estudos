import { expect, type Page, test } from "@playwright/test";
import {
  enter,
  notebookSite,
  type Site,
  seed,
  student,
} from "~/features/notebook/account/site";
import { question } from "~/platform/fixtures";

test.describe.configure({ mode: "serial", timeout: 90_000 });

let site: Site;

test.beforeAll(async () => {
  site = await notebookSite();
});

test.afterAll(() => site?.close());

const areas = [
  ["/caderno", "Meu caderno"],
  ["/caderno/revisao", "Revisão espaçada"],
  ["/caderno/erros", "Caderno de erros"],
  ["/caderno/sem-rede", "Estudar sem rede"],
  ["/caderno/sincronizacao", "Sincronização"],
] as const;

async function menu(page: Page) {
  const drawer = page.locator("#secoes");
  const opened = await drawer.evaluate((node) => node.matches(":popover-open"));

  if (!opened && (page.viewportSize()?.width ?? 0) < 1024) {
    await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  }

  return page.getByRole("navigation", { name: "Seu caderno" });
}

test("o caderno troca o menu lateral pelo menu das próprias áreas", async ({
  page,
  context,
}) => {
  const { token } = await student(site);
  await enter(context, site, token);

  for (const [path, title] of areas) {
    await page.goto(`${site.origin}${path}`);
    await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
    await expect(page.locator(".notebook .masthead, .nb-tabs")).toHaveCount(0);
    await expect(
      page.getByRole("navigation", { name: "Ferramentas do caderno" }),
    ).toHaveCount(0);

    const nav = await menu(page);
    await expect(nav.getByRole("link", { name: "Voltar ao Atlas" })).toBeVisible();
    await expect(nav.getByRole("searchbox")).toHaveAttribute(
      "placeholder",
      "Buscar no caderno",
    );
    await expect(nav.getByRole("link", { name: "Apagar meu caderno" })).toBeVisible();
    await expect(nav.locator('[aria-current="page"]')).toHaveAttribute("href", path);
    await expect(nav.locator('[aria-current="page"]')).toHaveAccessibleName(title);
    await page.keyboard.press("Escape");
  }
});

test("a sincronização mostra o estado e apaga o caderno depois da confirmação", async ({
  page,
  context,
}) => {
  const { token } = await student(site);
  await enter(context, site, token);
  await page.goto(`${site.origin}/caderno`);
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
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
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
  await expect(page.getByText("Nota para apagar")).toHaveCount(0);
});

test("o registro abre pela linha inteira e a remoção fica separada", async ({
  page,
  context,
}) => {
  const { token } = await student(site);
  await enter(context, site, token);
  await page.goto(`${site.origin}/caderno`);
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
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

  await remove.click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Cancelar" }).click();
  await expect(page.locator("dialog")).toHaveCount(0);

  await row.click({ position: { x: 120, y: 24 } });
  await expect(page).toHaveURL(new RegExp(`/questoes/${question}$`));
});
