import { randomBytes } from "node:crypto";

export const insert = `INSERT INTO student_users(id,email,password_hash,email_verified,role)
  SELECT ?1,?2,?3,1,'admin'
  WHERE NOT EXISTS(SELECT 1 FROM student_users WHERE role='admin' OR email=?2)
  AND (EXISTS(SELECT 1 FROM admin_users WHERE disabled=0)
       OR NOT EXISTS(SELECT 1 FROM admin_users WHERE username=?4))`;

export const editorial = `INSERT INTO admin_users(id,username,password_hash,created_at)
  SELECT ?1,?2,?3,?4
  WHERE EXISTS(SELECT 1 FROM student_users WHERE id=?5 AND role='admin')
  AND NOT EXISTS(SELECT 1 FROM admin_users WHERE disabled=0 OR username=?2)`;

export async function account(name: string) {
  const password = randomBytes(24).toString("base64url");
  const hash = await Bun.password.hash(password, {
    algorithm: "argon2id",
    memoryCost: 19456,
    timeCost: 2,
  });

  return { id: crypto.randomUUID(), name, hash, password };
}

export function address(value: string) {
  const normalized = value.trim().toLowerCase();
  const parts = normalized.split("@");
  const [name, domain = ""] = parts;
  const labels = domain.split(".");
  const local = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/u;
  const label = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/u;

  if (
    parts.length !== 2 ||
    normalized.length > 254 ||
    name.length > 64 ||
    !local.test(name) ||
    labels.length < 2 ||
    !labels.every((part) => label.test(part))
  ) {
    throw new Error("Informe um e-mail administrativo válido em ATLAS_ADMIN_EMAIL.");
  }

  return normalized;
}
