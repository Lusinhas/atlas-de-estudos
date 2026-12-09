import { expect, type Locator } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { enrollment, rule } from "./fields";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a regra da nova senha aparece ao digitar e se recolhe ao apagar", async ({
  page,
  site,
}, { project }) => {
  const dialog = await enrollment(page, site);
  const password = dialog.getByLabel("Senha", { exact: true });
  const hint = dialog.locator(".secret-rule");
  const live = dialog.locator(".secret-input ~ [aria-live='polite']");
  const rest = async () => {
    if (project.name === "celular") {
      await expect(hint).toBeVisible();
      await expect(hint).toHaveAttribute("data-state", "empty");
    } else {
      await expect(hint).toBeHidden();
    }
  };

  await rest();
  await expect(password).toHaveAccessibleDescription(rule);
  await expect(live).toHaveText("");

  await password.pressSequentially("a");
  await expect(hint).toBeVisible();
  await expect(hint).toContainText("Use 15 caracteres ou mais.");
  await expect(live).toHaveText("");

  await password.fill("uma frase longa o bastante");
  await expect(hint).toContainText("Comprimento adequado.");
  await expect(live).toHaveText("Comprimento adequado.");

  await password.fill("");
  await rest();
  await expect(password).toHaveAccessibleDescription(rule);
});

test("um envio inválido mostra a regra junto do erro", async ({ page, site }) => {
  const dialog = await enrollment(page, site);
  const password = dialog.getByLabel("Senha", { exact: true });
  const hint = dialog.locator(".secret-rule");
  const email = `${crypto.randomUUID()}@example.test`;

  await dialog.getByRole("textbox", { name: "E-mail", exact: true }).fill(email);
  await dialog.getByRole("button", { name: "Criar conta" }).click();
  await expect(hint).toBeVisible();
  expect(await message(password)).not.toBe("");

  await password.fill("aaaaaaaaaaaaaaaa");
  await dialog.getByRole("button", { name: "Criar conta" }).click();
  await expect(dialog.locator(".action-error")).toBeVisible();
  await expect(hint).toBeVisible();
});

test("a criação de conta e a troca de senha da equipe usam a mesma regra", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);

  for (const [path, label] of [
    ["/admin/estudantes", "Senha"],
    ["/admin/conta", "Nova senha"],
  ]) {
    await page.goto(`${site.origin}${path}`);
    const field = page.locator(".field").filter({ has: page.getByLabel(label) });
    const hint = field.locator(".secret-rule");

    await expect(hint).toBeHidden();
    await page.getByLabel(label, { exact: true }).pressSequentially("a");
    await expect(hint).toBeVisible();
  }
});

async function message(field: Locator) {
  return field.evaluate((node) => (node as HTMLInputElement).validationMessage);
}
