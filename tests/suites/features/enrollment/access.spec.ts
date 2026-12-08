import { expect, test } from "@playwright/test";
import { localOptions } from "@scripts/local/host";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";
import { sessionCookie } from "~/features/identity/fixture";
import { editor, exam, question } from "~/platform/fixtures";
import { closeBrowser, fixture } from "~/platform/hosting";

import { enter, register } from "./index";
import { signInManager } from "./manager";

test.use({ trace: "off", video: "off", screenshot: "off" });

test.describe("retorno ao acervo protegido", () => {
  let site: Awaited<ReturnType<typeof fixture>>;
  const email = `${crypto.randomUUID()}@example.test`;

  test.beforeAll(async () => {
    site = await fixture(0, true, true);
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare(`INSERT INTO student_users (id,email,password_hash,email_verified)
      SELECT ?,?,password_hash,1 FROM admin_users WHERE username=?`)
      .bind(crypto.randomUUID(), email, editor)
      .run();
  });
  test.afterAll(async () => {
    await site?.close();
  });

  test("o acesso protegido retorna à questão da prova após autenticar o estudante", async ({
    page,
  }) => {
    await page.goto(`${site.origin}/?conta=cadastro`);
    const closed = page.getByRole("dialog", { name: "Cadastro fechado" });
    await expect(closed).toBeVisible();
    await expect(page.getByRole("button", { name: "Criar conta" })).toHaveCount(0);
    await expect(closed.locator("a.identity-back")).toHaveCount(0);
    await expect(
      closed.getByRole("link", { name: "Entrar", exact: true }),
    ).toHaveAttribute("href", "/?acesso=entrar");
    const path = `/questoes/${question}?caderno=${exam}`;
    await page.goto(`${site.origin + path}&busca=anotacao`);
    await expect(page.getByRole("heading", { name: "Entrar no Atlas" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Criar conta" })).toHaveCount(0);
    expect(page.url()).not.toContain("anotacao");

    await page.getByLabel("E-mail", { exact: true }).fill(email);
    await page.getByLabel("Senha", { exact: true }).fill(site.password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await expect(page).toHaveURL(site.origin + path);
    await expect(page.getByRole("heading", { name: /questão/i }).first()).toBeVisible();
    expect((await sessionCookie(page))?.expires).toBe(-1);
    expect((await page.goto(`${site.origin}/admin`))?.status()).toBe(403);
  });
});

test("o cadastro aberto pela administração permite entrar sem confirmar o e-mail", async ({
  page,
}) => {
  test.setTimeout(70000);
  const site = await fixture(0, false, true);
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const email = `${crypto.randomUUID()}@example.test`;

  try {
    await signInManager(page, site, true);
    await page.goto(`${site.origin}/admin/politicas`);
    const refused = await page.evaluate(async () => {
      const result = await fetch("/api/admin/student-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationOpen: false }),
      });
      return { status: result.status, code: (await result.json()).error.code };
    });
    expect(refused).toEqual({ status: 403, code: "CSRF_INVALID" });
    await page.getByLabel("Permitir que estudantes criem contas").check();
    await Promise.all([
      page.waitForNavigation(),
      page.getByRole("button", { name: "Salvar configurações" }).click(),
    ]);
    await expect
      .poll(
        async () =>
          await db
            .prepare("SELECT registration_open FROM student_settings WHERE id=1")
            .first("registration_open"),
      )
      .toBe(1);
    await page.goto(`${site.origin}/conta`);
    await page.getByRole("button", { name: "Sair da conta" }).click();
    const password = crypto.randomUUID();
    await register(page, email, password);
    await expect(page.getByRole("status")).toContainText("Solicitação recebida");

    await expect(page.getByRole("button", { name: /reenviar/i })).toHaveCount(0);
    await page
      .getByRole("dialog")
      .getByRole("link", { name: "Entrar", exact: true })
      .click();
    await expect(page.getByRole("dialog", { name: "Entrar no Atlas" })).toBeVisible();
    await enter(page, email, password);
  } finally {
    await closeBrowser(page, site);
  }
});

test("o ambiente abre o cadastro e preserva a preferência salva pelo administrador", async ({
  page,
}) => {
  test.setTimeout(70000);
  const site = await policySite({
    ATLAS_STUDENT_REGISTRATION_OPEN: "1",
    ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED: "0",
  });

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db.prepare("UPDATE student_settings SET email_verification_required=1").run();
    await page.goto(`${site.origin}/?conta=entrar`);
    await register(page, `${crypto.randomUUID()}@example.test`, crypto.randomUUID());

    await signInManager(page, site);
    await page.goto(`${site.origin}/admin/politicas`);
    const policy = page.getByRole("switch", {
      name: "Permitir que estudantes criem contas",
    });
    await expect(policy).toBeChecked();
    await expect(policy).toBeDisabled();
    await expect(policy).toHaveAccessibleDescription(
      /O ambiente mantém o cadastro público aberto/,
    );
    const verification = page.getByRole("switch", {
      name: "Exigir verificação de e-mail",
    });
    await expect(verification).not.toBeChecked();
    await expect(verification).toBeDisabled();
    await expect(verification).toHaveAccessibleDescription(/dispensa a confirmação/);

    const [saved] = await Promise.all([
      page.waitForResponse((response) => response.request().method() === "PATCH"),
      page.waitForNavigation(),
      page.getByRole("button", { name: "Salvar configurações" }).click(),
    ]);
    expect(saved.status()).toBe(200);
    expect(saved.request().postDataJSON()).toEqual({ accessRequired: true });
    expect(
      await db
        .prepare(`SELECT registration_open, access_required, email_verification_required
                  FROM student_settings`)
        .first(),
    ).toEqual({
      registration_open: 0,
      access_required: 1,
      email_verification_required: 1,
    });
  } finally {
    await closeBrowser(page, site);
  }
});

test("o ambiente libera o acervo aos visitantes e preserva o controle de acesso salvo", async ({
  page,
}) => {
  test.setTimeout(70000);
  const site = await policySite({
    ATLAS_STUDENT_ACCESS_REQUIRED: "0",
    ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED: "1",
  });
  const origin = site.origin;

  try {
    expect((await page.goto(`${origin}/questoes`))?.status()).toBe(200);
    await expect(page).toHaveURL(`${origin}/questoes`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/questões/i);
    expect((await page.request.get(`${origin}/api/questions`)).status()).toBe(200);
    expect(
      (await page.request.get(`${origin}/api/admin/student-settings`)).status(),
    ).toBe(401);
    expect((await page.request.get(`${origin}/api/student/mfa`)).status()).toBe(401);
    await page.goto(`${origin}/?conta=recuperar`);
    const back = page
      .getByRole("dialog", { name: "Recuperar senha" })
      .getByRole("link", { name: "Voltar para o login" });
    await expect(back).toHaveCount(1);
    await back.click();
    await expect(page).toHaveURL(`${origin}/?acesso=entrar`);
    await expect(page.getByRole("dialog", { name: "Entrar no Atlas" })).toBeVisible();

    const session = await page.request.post(`${origin}/api/admin/login`, {
      headers: { Origin: origin },
      data: { username: editor, password: site.password },
    });
    expect(session.ok()).toBe(true);
    await page.goto(`${origin}/admin/politicas`);
    const policy = page.getByRole("switch", {
      name: "Exigir login para acessar o acervo",
    });
    await expect(policy).not.toBeChecked();
    await expect(policy).toBeDisabled();
    await expect(policy).toHaveAccessibleDescription(
      /O ambiente mantém o acervo aberto a visitantes/,
    );
    const verification = page.getByRole("switch", {
      name: "Exigir verificação de e-mail",
    });
    await expect(verification).toBeChecked();
    await expect(verification).toBeDisabled();
    await expect(verification).toHaveAccessibleDescription(/exige a confirmação/);

    await page
      .getByRole("switch", { name: "Permitir que estudantes criem contas" })
      .check();
    const [saved] = await Promise.all([
      page.waitForResponse((response) => response.request().method() === "PATCH"),
      page.waitForNavigation(),
      page.getByRole("button", { name: "Salvar configurações" }).click(),
    ]);
    expect(saved.status()).toBe(200);
    expect(saved.request().postDataJSON()).toEqual({ registrationOpen: true });
    const db = await site.host.getD1Database("DB", "atlas-backend");
    expect(
      await db
        .prepare(`SELECT registration_open, access_required, email_verification_required
                  FROM student_settings`)
        .first(),
    ).toEqual({
      registration_open: 1,
      access_required: 1,
      email_verification_required: 0,
    });

    const refused = await page.request.post(`${origin}/api/student/register`, {
      headers: { Origin: origin },
      data: {
        email: `${crypto.randomUUID()}@example.test`,
        password: crypto.randomUUID(),
      },
    });
    expect(refused.status()).toBe(503);
    expect((await refused.json()).error.code).toBe("EMAIL_UNAVAILABLE");
  } finally {
    await closeBrowser(page, site);
  }
});

test("o ambiente pode exigir login e fechar o cadastro mesmo com preferências abertas", async ({
  page,
}) => {
  test.setTimeout(70000);
  const site = await policySite({
    ATLAS_STUDENT_ACCESS_REQUIRED: "1",
    ATLAS_STUDENT_REGISTRATION_OPEN: "0",
    ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED: "1",
  });

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare("UPDATE student_settings SET access_required=0, registration_open=1")
      .run();
    expect((await page.request.get(`${site.origin}/api/questions`)).status()).toBe(401);
    await page.goto(`${site.origin}/?conta=cadastro`);
    await expect(page.getByRole("heading", { name: "Cadastro fechado" })).toBeVisible();

    await signInManager(page, site);
    await page.goto(`${site.origin}/admin/politicas`);
    const access = page.getByRole("switch", {
      name: "Exigir login para acessar o acervo",
    });
    const registration = page.getByRole("switch", {
      name: "Permitir que estudantes criem contas",
    });
    await expect(access).toBeChecked();
    await expect(access).toBeDisabled();
    await expect(access).toHaveAccessibleDescription(/O ambiente exige login/);
    await expect(registration).not.toBeChecked();
    await expect(registration).toBeDisabled();
    await expect(registration).toHaveAccessibleDescription(/cadastro público fechado/);

    await expect(
      page.getByRole("button", { name: "Salvar configurações" }),
    ).toBeDisabled();
  } finally {
    await closeBrowser(page, site);
  }
});

function policySite(bindings: Record<string, string>) {
  return fixture(0, false, true, async (settings) => {
    const options = await localOptions(settings);
    const backend = options.workers.find((worker) => worker.name === "atlas-backend");
    if (!backend) {
      throw new Error("A fixture depende do Worker do backend.");
    }

    backend.bindings = { ...backend.bindings, ...bindings };

    return new Miniflare(convertV4MiniflareOptions(options));
  });
}
