import { expect, test } from "@playwright/test";
import { enter, studentSite } from "~/platform/accounts";

test("a conta identifica pelo nome, conserva o e-mail de acesso e permite remover o nome", async ({
  page,
}) => {
  const site = await studentSite();
  try {
    await enter(page, site.origin, site.first);
    await expect(page.getByRole("heading", { name: "Entrar" })).toHaveCount(0);
    await page.goto(`${site.origin}/conta`);
    const profile = page.getByRole("region", { name: "Dados da conta" });
    const form = page
      .locator("details")
      .filter({ has: page.locator("[name=username]") });
    const field = form.getByRole("textbox", { name: "Nome de usuário" });
    await form.locator("summary").click();
    await field.fill("Ana_42");
    await form.getByRole("button", { name: "Salvar nome de usuário" }).click();
    await expect(form.getByRole("status")).toHaveText("Nome de usuário salvo.");
    await expect(profile).toContainText(site.first.email);
    await expect(form.locator("summary")).toContainText("Ana_42");
    await field.fill("Ana_43");
    await expect(form.getByRole("status")).toHaveCount(0);

    await page.reload();
    await expect(profile).toContainText("Ana_42");
    await form.locator("summary").click();
    await expect(field).toHaveValue("Ana_42");
    await field.fill("");
    await form.getByRole("button", { name: "Salvar nome de usuário" }).click();
    await expect(form.getByRole("status")).toHaveText("Nome de usuário removido.");
    await page.reload();
    await expect(profile).toContainText(site.first.email);
    await expect(profile).not.toContainText("Ana_42");
  } finally {
    await site.close();
  }
});

test("um aviso da página continua visível sobre a janela de configuração", async ({
  page,
}) => {
  const site = await studentSite();
  try {
    await enter(page, site.origin, site.first);
    await page.goto(`${site.origin}/conta/seguranca`);
    const panel = page
      .locator("details")
      .filter({ has: page.locator("[name=currentPassword]") });
    await panel.locator("summary").click();
    await panel.getByLabel("Senha atual", { exact: true }).fill(crypto.randomUUID());
    await panel.getByLabel("Nova senha", { exact: true }).fill(crypto.randomUUID());
    await panel.getByRole("button", { name: "Salvar nova senha" }).click();
    const notice = page.locator(".toast-card[data-tone='error']");
    await expect(notice).toBeVisible();

    await page
      .getByRole("button", { name: "Cadastrar chave de acesso" })
      .press("Enter");
    const dialog = page.getByRole("dialog", { name: "Configurar chave de acesso" });
    await expect(dialog.locator(".toast-card")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(notice).toBeVisible();
  } finally {
    await site.close();
  }
});
