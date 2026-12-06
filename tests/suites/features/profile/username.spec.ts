import { expect, test } from "@playwright/test";
import { signIn, studentSite } from "~/features/identity/fixture";

test("a conta identifica pelo nome, conserva o e-mail de acesso e permite remover o nome", async ({
  page,
}) => {
  const site = await studentSite();
  try {
    await signIn(page, site.origin, site.first);
    await expect(page.getByRole("heading", { name: "Entrar" })).toHaveCount(0);
    await page.goto(`${site.origin}/conta`);
    const profile = page.getByRole("region", { name: "Perfil" });
    const form = page
      .locator("details")
      .filter({ has: page.locator("[name=username]") });
    const field = form.getByRole("textbox", { name: "Nome de usuário" });
    await form.locator("summary").click();
    await field.fill("Ana_42");
    await form.getByRole("button", { name: "Salvar nome de usuário" }).click();
    await expect(form.getByRole("status")).toHaveText("Nome de usuário salvo.");
    await expect(profile).toContainText(site.first.email);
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
