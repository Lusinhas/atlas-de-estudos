import { expect, type Locator, type Page } from "@playwright/test";
import { enterTeam } from "~/features/entry/team/session";
import type { fixture } from "~/platform/hosting";
import { test } from "~/platform/hosting/site";
import { accessDialog } from "./support";

type Site = Awaited<ReturnType<typeof fixture>>;

const rule = /Use 15 caracteres ou mais\. Evite senhas comuns/;

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a regra da nova senha aparece ao digitar e se recolhe ao apagar", async ({
  page,
  site,
}) => {
  const dialog = await enrollment(page, site);
  const password = dialog.getByLabel("Senha", { exact: true });
  const hint = dialog.locator(".secret-rule");
  const live = dialog.locator(".secret-input ~ [aria-live='polite']");

  await expect(hint).toBeHidden();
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
  await expect(hint).toBeHidden();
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

test("no celular, a folha do cadastro fica parada quando a regra aparece", async ({
  page,
  site,
}, { project }) => {
  test.skip(project.name !== "celular", "A folha presa ao pé existe só no celular.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const dialog = await enrollment(page, site);
  const password = dialog.getByLabel("Senha", { exact: true });
  const create = dialog.getByRole("button", { name: "Criar conta" });
  const email = `${crypto.randomUUID()}@example.test`;

  await dialog.getByRole("textbox", { name: "E-mail", exact: true }).fill(email);
  await password.tap();
  const before = await place(dialog, password);
  await password.pressSequentially("a");
  await expect(dialog.locator(".secret-rule")).toBeVisible();

  expect(await place(dialog, password)).toEqual(before);
  await expect(create).toBeInViewport({ ratio: 1 });

  await password.fill("aaaaaaaaaaaaaaaa");
  await create.click();
  await expect(dialog.locator(".action-error")).toBeInViewport({ ratio: 1 });
});

test("a regra aparece sem transição com movimento reduzido ou pausado", async ({
  page,
  site,
}) => {
  const dialog = await enrollment(page, site);
  const reveal = dialog.locator(".secret-reveal");

  expect(await motion(reveal)).toBe(true);

  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await motion(reveal)).toBe(false);
  await dialog.getByLabel("Senha", { exact: true }).pressSequentially("a");
  await expect(dialog.locator(".secret-rule")).toBeVisible();

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => {
    document.documentElement.dataset.motion = "paused";
  });
  expect(await motion(reveal)).toBe(false);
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

async function enrollment(page: Page, site: Site) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await db.prepare("UPDATE student_settings SET registration_open=1 WHERE id=1").run();
  await page.goto(`${site.origin}/?acesso=cadastro`);
  const dialog = accessDialog(page, "Criar conta de estudante");
  await expect(dialog).toBeVisible();

  return dialog;
}

async function place(dialog: Locator, field: Locator) {
  const [sheet, input] = await Promise.all([dialog.boundingBox(), field.boundingBox()]);

  return [Math.round(sheet?.y ?? 0), Math.round(input?.y ?? 0)];
}

async function message(field: Locator) {
  return field.evaluate((node) => (node as HTMLInputElement).validationMessage);
}

async function motion(reveal: Locator) {
  const durations = await reveal.evaluate(
    (node) => getComputedStyle(node).transitionDuration,
  );

  return durations.split(",").some((value) => parseFloat(value) > 0);
}
