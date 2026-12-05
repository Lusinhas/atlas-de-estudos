import { expect, test } from "@playwright/test";
import { closeBrowser, fixture } from "~/platform/hosting";
import { signInManager } from "./manager";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("o editor criado pela administração entra no painel com a sessão de estudante", async ({
  page,
}) => {
  test.setTimeout(70_000);
  const site = await fixture(0, false, true);
  const email = `${crypto.randomUUID()}@example.test`;
  const password = crypto.randomUUID();

  try {
    await signInManager(page, site);
    await page.goto(`${site.origin}/admin/estudantes`);
    const form = page
      .locator("section")
      .filter({
        has: page.getByRole("heading", {
          name: "Criar conta de estudante",
          exact: true,
        }),
      })
      .getByRole("button", { name: "Criar conta", exact: true });
    await page.getByLabel("E-mail", { exact: true }).fill(email);
    await page.getByLabel("Senha", { exact: true }).fill(password);
    await page.getByLabel("Cargo", { exact: true }).first().selectOption("editor");
    await Promise.all([page.waitForNavigation(), form.click()]);
    await expect(page.getByRole("heading", { name: email })).toBeVisible();
    await page.goto(`${site.origin}/conta`);
    await page.getByRole("button", { name: "Sair da conta" }).click();
    await page.getByLabel("E-mail", { exact: true }).fill(email);
    await page.getByLabel("Senha", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await expect(page.getByText("Editor", { exact: true })).toBeVisible();
    await page
      .getByRole("link", { name: "Painel editorial", exact: true })
      .first()
      .click();
    await expect(
      page.getByRole("heading", { name: "Coleções editoriais" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Contas e acesso" })).toHaveCount(0);
    expect((await page.goto(`${site.origin}/admin/estudantes`))?.status()).toBe(403);

    await page.goto(`${site.origin}/api/docs`);
    await expect(
      page
        .locator(".opblock-summary-path")
        .first()
        .or(page.locator(".opblock-tag").first())
        .first(),
    ).toBeVisible();
  } finally {
    await closeBrowser(page, site);
  }
});
