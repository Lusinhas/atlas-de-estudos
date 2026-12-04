import type { Row } from "../../../runtime";
import { identity } from "./identity";

export function insert(
  db: D1Database,
  table: string,
  row: Row & { id: string },
  related: Row[] = [],
) {
  const { id, ...data } = row;
  const key = identity(id, [data, ...related]);
  const pairs = Object.entries(data);
  const columns = ["id", ...pairs.map(([field]) => snake(field))];
  const slots = [key.sql, ...pairs.map(() => "?")];

  return db
    .prepare(`INSERT INTO ${table}(${columns}) VALUES(${slots})`)
    .bind(...key.args, ...pairs.map(([, value]) => encoded(value)));
}

export function encoded(value: unknown) {
  return value !== null && typeof value === "object" ? JSON.stringify(value) : value;
}

export function snake(key: string) {
  return key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
}
