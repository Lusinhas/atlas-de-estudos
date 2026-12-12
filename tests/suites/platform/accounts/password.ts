import type { Miniflare } from "miniflare";
import { editor } from "~/platform/fixtures";
import { fixture } from "~/platform/hosting";
import { onLocalhost } from "~/platform/hosting/local";

interface Host {
  host: Miniflare;
}

export interface Credentials {
  email: string;
  password: string;
}

export async function learner(site: Host): Promise<Credentials> {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const email = `${crypto.randomUUID()}@example.test`;
  const password = crypto.randomUUID();
  const digest = await Bun.password.hash(password, {
    algorithm: "argon2id",
    memoryCost: 19456,
    timeCost: 2,
  });

  await db
    .prepare(`
      INSERT INTO student_users(id,email,password_hash,email_verified,created_at)
      VALUES(?,?,?,1,unixepoch())
    `)
    .bind(crypto.randomUUID(), email, digest)
    .run();

  return { email, password };
}

export async function manager(site: Host & { password: string }) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const email = `${crypto.randomUUID()}@example.test`;

  await db
    .prepare(`INSERT INTO student_users (id,email,password_hash,email_verified,role)
      SELECT ?,?,password_hash,1,'admin' FROM admin_users WHERE username=?`)
    .bind(crypto.randomUUID(), email, editor)
    .run();

  return { email, password: site.password } satisfies Credentials;
}

export async function studentSite(catalog = false, accessRequired = true) {
  const site = await fixture(0, catalog, accessRequired);

  try {
    const [first, second] = await Promise.all([learner(site), learner(site)]);

    return { origin: onLocalhost(site.origin), first, second, close: site.close };
  } catch (error) {
    await site.close();
    throw error;
  }
}
