import type { Page } from "@playwright/test";
import { fixture } from "~/platform/hosting";

type Site = Awaited<ReturnType<typeof fixture>>;

export async function studentSite(catalog = false, accessRequired = true) {
  const site = await fixture(0, catalog, accessRequired);
  const address = new URL(site.origin);
  address.hostname = "localhost";

  try {
    const [first, second] = await Promise.all([learner(site), learner(site)]);

    return { origin: address.origin, first, second, close: site.close };
  } catch (error) {
    await site.close();
    throw error;
  }
}

export async function learner(site: Pick<Site, "host">) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const email = `${crypto.randomUUID()}@example.test`;
  const password = crypto.randomUUID();
  const digest = await Bun.password.hash(password, {
    algorithm: "argon2id",
    memoryCost: 19456,
    timeCost: 2,
  });
  await db
    .prepare(`INSERT INTO student_users(id,email,password_hash,email_verified,created_at)
    VALUES(?,?,?,1,unixepoch())`)
    .bind(crypto.randomUUID(), email, digest)
    .run();
  return { email, password };
}

export async function signIn(
  page: Page,
  origin: string,
  user: Awaited<ReturnType<typeof learner>>,
  remember = false,
) {
  await page.goto(`${origin}/?acesso=entrar&next=/conta`);
  const dialog = page.getByRole("dialog", { name: "Entrar no Atlas" });
  await dialog.getByRole("textbox", { name: "E-mail", exact: true }).fill(user.email);
  await dialog.getByLabel("Senha", { exact: true }).fill(user.password);
  if (remember) {
    await dialog.getByRole("checkbox", { name: "Lembrar de mim" }).check();
  }
  await dialog.getByRole("button", { name: "Entrar", exact: true }).click();
}

export async function enter(
  page: Page,
  origin: string,
  user: Awaited<ReturnType<typeof learner>>,
) {
  await signIn(page, origin, user);
  await page.waitForURL((url) => !url.searchParams.has("acesso"));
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
