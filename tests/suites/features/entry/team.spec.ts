import { expect, test } from "@playwright/test";
import { editor } from "~/platform/fixtures";
import { closeBrowser, fixture } from "~/platform/hosting";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a equipe entra na instalação aberta após corrigir suas credenciais", async ({
  page,
}) => {
  const site = await fixture(0, false);

  try {
    await page.goto(`${site.origin}/admin`);
    await expect(page.getByRole("heading", { name: "Acesso da equipe" })).toBeVisible();
    const description = page.getByText(/Entre com seu usuário editorial/);
    const spacing = await description.evaluate((copy) => {
      const title = copy.previousElementSibling;
      const label = copy.parentElement?.querySelector("label");
      if (!title || !label) {
        throw new Error("A descrição deve ligar o título ao primeiro campo.");
      }

      const bounds = copy.getBoundingClientRect();
      const line = Number.parseFloat(getComputedStyle(copy).lineHeight);

      return [
        (bounds.top - title.getBoundingClientRect().bottom) / line,
        (label.getBoundingClientRect().top - bounds.bottom) / line,
      ];
    });
    expect(Math.min(...spacing)).toBeGreaterThan(0);
    expect(spacing[0]).toBeLessThan(0.4);
    expect(spacing[1]).toBeLessThan(0.8);

    const navigation = page.getByRole("navigation", { name: "Caminho da página" });
    await expect(navigation.getByRole("link", { name: "Início" })).toHaveAttribute(
      "href",
      "/",
    );
    const password = page.getByLabel("Senha", { exact: true });
    await page.getByLabel("Usuário", { exact: true }).fill(editor);
    await password.fill(crypto.randomUUID());
    const submit = page.getByRole("button", { name: "Entrar na administração" });
    const refused = page.waitForResponse(
      (res) => new URL(res.url()).pathname === "/api/admin/login",
    );
    await submit.click();
    expect((await refused).status()).toBe(401);
    await expect(page.getByRole("alert")).toBeVisible();

    await password.fill(site.password);
    await submit.click();
    await expect(
      page.getByRole("heading", { name: "Coleções editoriais" }),
    ).toBeVisible();
    await expect(page.getByLabel("Senha", { exact: true })).toHaveCount(0);
  } finally {
    await closeBrowser(page, site);
  }
});
