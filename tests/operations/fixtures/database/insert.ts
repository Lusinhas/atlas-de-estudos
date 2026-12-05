import type { Database, SQLQueryBindings } from "bun:sqlite";

export function insert(db: Database, table: string, row: Record<string, unknown>) {
  const names = Object.keys(row).map((key) =>
    key.replace(/[A-Z]/gu, (char) => `_${char.toLowerCase()}`),
  );
  const slots = names.map(() => "?");

  db.query(`INSERT INTO ${table} (${names.join(",")}) VALUES (${slots.join(",")})`).run(
    ...Object.values(row).map(binding),
  );
}

function binding(value: unknown): SQLQueryBindings {
  if (value == null || typeof value === "string" || typeof value === "number") {
    return value ?? null;
  }

  return typeof value === "boolean" ? Number(value) : JSON.stringify(value);
}
