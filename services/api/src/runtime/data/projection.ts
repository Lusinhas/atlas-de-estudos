import type { Row } from "./database";

export const institution = object("i", {
  slug: "slug",
  name: "name",
  shortName: "short_name",
});

export const subject = object("s", {
  id: "id",
  slug: "slug",
  name: "name",
  area: "area",
});

export function isRow(value: unknown): value is Row {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export function unpack(row: Row, fields: string[]) {
  const result = { ...row };

  for (const key of fields) {
    if (typeof result[key] === "string") {
      result[key] = JSON.parse(result[key]);
    }
  }

  return result;
}

export function object(alias: string, fields: Record<string, string>) {
  const pairs = Object.entries(fields).map(
    ([key, column]) => `'${key}',${alias}.${column}`,
  );

  return `CASE WHEN ${alias}.id IS NOT NULL THEN json_object(${pairs.join(",")}) END`;
}
