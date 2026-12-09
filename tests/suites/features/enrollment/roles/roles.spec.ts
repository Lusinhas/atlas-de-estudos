import { expect, test } from "@playwright/test";
import { enterTeam, signInManager } from "~/platform/accounts";
import { closeBrowser, fixture } from "~/platform/hosting";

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
    const creation = page.getByRole("region", { name: "Criar conta", exact: true });
    const form = creation.getByRole("button", { name: "Criar conta", exact: true });
    await creation.getByLabel("E-mail", { exact: true }).fill(email);
    await creation.getByLabel("Senha", { exact: true }).fill(password);
    await creation.getByLabel("Cargo", { exact: true }).selectOption("editor");
    await Promise.all([page.waitForNavigation(), form.click()]);
    await expect(page.getByRole("rowheader", { name: email })).toBeVisible();
    await page.goto(`${site.origin}/conta`);
    await page.getByRole("button", { name: "Sair da conta" }).click();
    await page.getByLabel("E-mail", { exact: true }).fill(email);
    await page.getByLabel("Senha", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("data-session", "staff");
    await page.goto(`${site.origin}/conta`);
    await expect(page.getByText("Editor", { exact: true })).toBeVisible();
    await expect(
      page.locator('a[href="/admin"]', { hasText: "Visão geral" }),
    ).not.toHaveCount(0);
    await page.goto(`${site.origin}/admin`);
    await expect(
      page.getByRole("table", { name: "Coleções editoriais" }),
    ).toBeVisible();
    expect((await page.goto(`${site.origin}/admin/estudantes`))?.status()).toBe(403);

    expect((await page.goto(`${site.origin}/admin/auditoria`))?.status()).toBe(403);
    expect((await page.goto(`${site.origin}/admin/secoes`))?.status()).toBe(403);
    const audit = await page.request.get(`${site.origin}/api/admin/audit`);
    expect(audit.status()).toBe(403);

    const [contract] = await Promise.all([
      page.waitForResponse(
        (response) => response.url() === `${site.origin}/api/openapi.json`,
      ),
      page.goto(`${site.origin}/api/docs`),
    ]);
    expect(contract.status()).toBe(200);
    const { paths } = await contract.json();
    expect(paths).toHaveProperty("/api/health");
    expect(paths).not.toHaveProperty("/api/admin/audit");
    await expect(
      page.getByRole("link", { name: "Catálogo", exact: true }),
    ).toBeVisible();

    await page.goto(`${site.origin}/admin`);
    const menu = page.locator('nav[aria-label="Área editorial"]');
    await expect(menu.locator('a[href="/admin"]')).toHaveCount(1);
    await expect(menu.locator('a[href="/admin/estudantes"]')).toHaveCount(0);
    await expect(menu.locator('a[href="/admin/secoes"]')).toHaveCount(0);
    await expect(menu.locator('a[href="/admin/auditoria"]')).toHaveCount(0);
  } finally {
    await closeBrowser(page, site);
  }
});

test("no celular, a situação de cada conta cabe no cartão", async ({ page }, {
  project,
}) => {
  test.skip(project.name !== "celular", "As contas viram cartões só no celular.");
  const site = await fixture(0, false, false);

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare(`INSERT INTO student_users (id,email,password_hash,email_verified)
        VALUES (?,?,'x',0)`)
      .bind(crypto.randomUUID(), `${crypto.randomUUID()}@example.test`)
      .run();
    await db
      .prepare(
        "UPDATE student_settings SET email_verification_required = 1 WHERE id = 1",
      )
      .run();
    await enterTeam(page, site);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(`${site.origin}/admin/estudantes`);
    const state = page.locator('td[data-label="Situação"] .editor-state').first();
    await expect(state).toHaveText("Verificação pendente");

    const [mark, cell] = await Promise.all([
      state.boundingBox(),
      state.locator("xpath=..").boundingBox(),
    ]);
    const edge = (box: typeof cell) => (box?.x ?? 0) + (box?.width ?? 0);
    expect(edge(mark)).toBeLessThanOrEqual(edge(cell) + 0.5);
  } finally {
    await closeBrowser(page, site);
  }
});

test("sem verificação de e-mail, as contas não aparecem como pendentes", async ({
  page,
}) => {
  const site = await fixture(0, false, false);

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare(`INSERT INTO student_users (id,email,password_hash,email_verified)
        VALUES (?,?,'x',0)`)
      .bind(crypto.randomUUID(), `${crypto.randomUUID()}@example.test`)
      .run();
    await enterTeam(page, site);
    await page.goto(`${site.origin}/admin/estudantes`);
    const state = page.locator('td[data-label="Situação"] .editor-state').first();

    await expect(state).toHaveText("Acesso ativo");
    await expect(page.getByText("Verificação pendente")).toHaveCount(0);
    await expect(page.getByPlaceholder("Buscar por e-mail")).toBeVisible();
  } finally {
    await closeBrowser(page, site);
  }
});
