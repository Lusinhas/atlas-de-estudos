import { expect, type Page } from "@playwright/test";
import { holdLogin } from "~/platform/accounts";
import { editor } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a equipe entra na instalação aberta após corrigir suas credenciais", async ({
  page,
  site,
}) => {
  await page.goto(`${site.origin}/admin`);
  const heading = page.getByRole("heading", { name: "Acesso da equipe", level: 1 });
  await expect(heading).toBeVisible();
  await expect(page.getByText(/Entre para revisar e publicar/)).toBeVisible();
  await expectCard(page);

  const user = page.getByLabel("Usuário", { exact: true });
  const password = page.getByLabel("Senha", { exact: true });
  await user.fill(editor);
  await password.fill(crypto.randomUUID());
  const submit = page.getByRole("button", { name: "Entrar na área editorial" });
  const attempts = await holdLogin(page);
  await submit.press("Enter");
  const pending = page.getByRole("button", { name: "Aguarde…" });
  await expect(pending).toBeFocused();
  await expect(pending).toHaveAttribute("aria-disabled", "true");
  await page.keyboard.press("Enter");
  const refused = attempts.release();
  expect((await refused).status()).toBe(401);
  await expectRefusal(page, user, password);
  expect(attempts.count()).toBe(1);

  await password.fill(site.password);
  await submit.click();
  await expect(
    page.getByRole("heading", { name: "Visão geral", level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("table", { name: "Coleções editoriais" })).toBeVisible();
  await expect(page.getByLabel("Senha", { exact: true })).toHaveCount(0);
  await page.goto(`${site.origin}/admin/conta`);
  await expect(page.getByLabel("Senha atual", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Nova senha", { exact: true })).toBeVisible();
  await expect(page.locator('a[href="/admin/estudantes"]').first()).toHaveText(
    "Contas",
  );
});

async function expectCard(page: Page) {
  const card = page.locator(".identity-card");
  const geometry = await card.evaluate((node) => {
    const bounds = node.getBoundingClientRect();
    const main = document.getElementById("conteudo")?.getBoundingClientRect();
    return {
      width: bounds.width,
      centered: main
        ? Math.abs(bounds.left + bounds.width / 2 - (main.left + main.width / 2))
        : 99,
      top: bounds.top,
    };
  });

  expect(geometry.width).toBeLessThanOrEqual(441);
  expect(geometry.centered).toBeLessThan(2);
  expect(geometry.top).toBeLessThan(230);
  await expect(card.locator("form")).toHaveCount(1);
}

async function expectRefusal(
  page: Page,
  user: ReturnType<Page["getByLabel"]>,
  password: ReturnType<Page["getByLabel"]>,
) {
  await expect(page.getByRole("alert")).toBeVisible();
  const problem = page.locator("form .action-error");
  const message = (await problem.textContent()) ?? "";
  await expect(problem).toBeVisible();
  await expect(user).toBeFocused();
  await expect(user).toHaveAccessibleDescription(message);
  await expect(password).toHaveAccessibleDescription(message);
  await page.getByRole("button", { name: "Fechar aviso" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(problem).toBeVisible();
  await user.focus();
  await page.keyboard.press("Tab");
  await expect(password).toBeFocused();
}
