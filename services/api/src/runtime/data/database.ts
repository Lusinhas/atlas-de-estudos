import { Database } from "@atlas/db";

export type Row = Record<string, unknown>;

const connections = new WeakMap<D1Database, Database>();

export function connection(binding: D1Database): Database {
  const existing = connections.get(binding);

  if (existing) {
    return existing;
  }

  const database = new Database(binding);
  connections.set(binding, database);

  return database;
}

export function rows<T = Row>(binding: D1Database, sql: string, ...values: unknown[]) {
  return connection(binding).all<T>(sql, values);
}

export function first<T = Row>(binding: D1Database, sql: string, ...values: unknown[]) {
  return connection(binding).first<T>(sql, values);
}
