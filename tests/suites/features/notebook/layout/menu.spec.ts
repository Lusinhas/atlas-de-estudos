import { expect, type Page, test } from "@playwright/test";
import { notebookSite, type Site } from "~/features/notebook/account/site";
import { admit, student } from "~/platform/accounts";

test.describe.configure({ timeout: 90_000 });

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
  await admit(context, site, token);

  for (const [path, title] of areas) {
    await page.goto(`${site.origin}${path}`);
    await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
    await expect(page.locator(".notebook .masthead")).toHaveCount(0);

    const nav = await menu(page);
    await expect(nav.getByRole("link", { name: "Voltar ao Atlas" })).toBeVisible();
    await expect(nav.getByRole("searchbox")).toHaveAttribute(
      "placeholder",
      "Buscar no caderno",
    );
    await expect(nav.getByRole("link", { name: "Apagar meu caderno" })).toHaveCount(0);
    await expect(nav.locator('[aria-current="page"]')).toHaveAttribute("href", path);
    await expect(nav.locator('[aria-current="page"]')).toHaveAccessibleName(title);
    await page.keyboard.press("Escape");
  }
});
