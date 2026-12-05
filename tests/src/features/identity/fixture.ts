import type { Page } from "@playwright/test";
import { fixture } from "~/platform/hosting";

type Site = Awaited<ReturnType<typeof fixture>>;

export async function studentSite() {
  const site = await fixture(0);
  const address = new URL(site.origin);
  address.hostname = "localhost";

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db.prepare("UPDATE student_settings SET access_required=1 WHERE id=1").run();
    const first = await learner(site);
    const second = await learner(site);

    return { origin: address.origin, first, second, close: site.close };
  } catch (error) {
    await site.close();
    throw error;
  }
}

async function learner(site: Site) {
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
) {
  await page.goto(`${origin}/?conta=entrar`);
  await page.getByRole("textbox", { name: "E-mail", exact: true }).fill(user.email);
  await page.getByLabel("Senha", { exact: true }).fill(user.password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
}

export async function signOut(page: Page, origin: string) {
  await page.goto(`${origin}/conta`);
  await page.getByRole("button", { name: "Sair da conta" }).click();
  await page.getByRole("button", { name: "Entrar", exact: true }).waitFor();
}
