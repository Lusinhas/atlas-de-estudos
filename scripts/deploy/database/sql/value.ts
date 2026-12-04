import { Institution, type Name } from "../../content";

export function literal(value: unknown): string {
  if (value instanceof Institution) {
    return `(SELECT id FROM institutions WHERE slug=${literal(value.slug)})`;
  }

  if (value == null) {
    return "NULL";
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(Number(value));
  }

  const text = typeof value === "string" ? value : JSON.stringify(value);

  if (text.includes("\0")) {
    return `CAST(X'${Buffer.from(text).toString("hex")}' AS TEXT)`;
  }

  return "'" + text.replaceAll("'", "''") + "'";
}

export function abortIdentity(name: Name, id: string) {
  const message = literal("Identidade incompatível em " + name + ": ");

  return `json_extract('{}',${message} || ${id})`;
}

export function input(record: unknown) {
  return `WITH input(v) AS (VALUES (${literal(record)}))`;
}
