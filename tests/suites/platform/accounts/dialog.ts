import { expect, type Locator, type Page } from "@playwright/test";
import { type Credentials, manager } from "./password";

type Site = Parameters<typeof manager>[0] & { origin: string };

export async function signIn(
  page: Page,
  origin: string,
  user: Credentials,
  remember = false,
) {
  await page.goto(`${origin}/?acesso=entrar&next=/conta`);
  const dialog = page.getByRole("dialog", { name: "Entrar no Atlas" });

  await submit(dialog, user, remember);
}

export async function enter(page: Page, origin: string, user: Credentials) {
  await signIn(page, origin, user);
  await page.waitForURL((url) => !url.searchParams.has("acesso"));
}

export async function signInManager(page: Page, site: Site, remember = false) {
  const user = await manager(site);

  await page.goto(site.origin);
  await page.getByRole("link", { name: "Entrar", exact: true }).click();
  await submit(page, user, remember);
  await expect(page.locator("html")).toHaveAttribute("data-session", "staff");
}

export async function signOut(page: Page, origin: string) {
  await page.goto(`${origin}/conta`);
  await page.getByRole("button", { name: "Sair da conta" }).click();
  await page.getByRole("button", { name: "Entrar", exact: true }).waitFor();
}

export async function sessionCookie(page: Page) {
  const cookies = await page.context().cookies(page.url());
  const cookie = cookies.find((item) => item.name === "atlas_student_session");

  if (!cookie) {
    return undefined;
  }

  const { expires, httpOnly, path, sameSite, secure } = cookie;

  return { expires, httpOnly, path, sameSite, secure };
}

async function submit(form: Page | Locator, user: Credentials, remember: boolean) {
  const email = form.getByRole("textbox", { name: "E-mail", exact: true });

  await email.fill(user.email);
  await form.getByLabel("Senha", { exact: true }).fill(user.password);

  if (remember) {
    await form.getByRole("checkbox", { name: "Lembrar de mim" }).check();
  }

  await form.getByRole("button", { name: "Entrar", exact: true }).click();
}
