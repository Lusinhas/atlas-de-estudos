import { createHash } from "node:crypto";

export type Row = Record<string, unknown>;

export function identity(kind: string, key: string) {
  const hex = createHash("sha256").update(`atlas:${kind}:${key}`).digest("hex");

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    "5" + hex.slice(13, 16),
    "a" + hex.slice(17, 20),
    hex.slice(20, 32),
  ].join("-");
}

export function fields<T extends Row>(row: T, ...names: (keyof T & string)[]): Row {
  return Object.fromEntries(
    names.map((key) => [key.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase()), row[key]]),
  );
}

export class Institution {
  constructor(readonly slug: string) {}

  toJSON() {
    return identity("institution", this.slug);
  }
}
