import { expect, type Page } from "@playwright/test";

export async function register(page: Page, email: string, password: string) {
  await page
    .getByRole("main")
    .getByRole("link", { name: "Criar conta", exact: true })
    .click();
  await page.getByLabel("E-mail", { exact: true }).fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(password);
  const [response] = await Promise.all([
    page.waitForResponse(
      (res) =>
        res.request().method() === "POST" &&
        new URL(res.url()).pathname === "/api/student/register",
    ),
    page.getByRole("button", { name: "Criar conta", exact: true }).click(),
  ]);
  expect(response.status()).toBe(202);
  expect(await response.json()).toEqual({ ok: true });
}

export async function enter(page: Page, email: string, password: string) {
  await page.getByLabel("E-mail", { exact: true }).fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Perfil", exact: true }),
  ).toBeVisible();

  const factors = page.waitForResponse(
    (res) => new URL(res.url()).pathname === "/api/student/mfa",
  );
  await page.goto(new URL("/conta/seguranca", page.url()).href);
  const response = await factors;
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ totp: false, passkeys: [] });
}

export async function checkPending(page: Page, email: string, password: string) {
  const refused = await page.evaluate(
    async (credentials) => {
      const response = await fetch("/api/student/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      return { status: response.status, code: (await response.json()).error?.code };
    },
    { email, password },
  );
  expect(refused).toEqual({ status: 403, code: "EMAIL_UNVERIFIED" });
}

export async function privateAddress(page: Page, email: string) {
  return page.evaluate((address) => {
    const saved = JSON.stringify([history.state, localStorage, sessionStorage]);
    const visible = location.href + saved;
    return !visible.includes(address) && !visible.includes(encodeURIComponent(address));
  }, email);
}
