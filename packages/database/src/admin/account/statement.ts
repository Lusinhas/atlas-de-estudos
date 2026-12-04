import { credentials } from "./credentials";

export async function createStatement(username: string, password: string) {
  const { name, hash } = await credentials(username, password);
  const fields = [crypto.randomUUID(), name, hash, new Date().toISOString()];
  const values = fields.map((value) => `'${value.replaceAll("'", "''")}'`);

  return [
    "INSERT INTO admin_users (id, username, password_hash, created_at)",
    `VALUES (${values.join(", ")});`,
  ].join("\n");
}
