import { Failure, invalid } from "../../../../runtime";
import { type CollectionName, isCollection, names } from "../catalog";
import { manifest, maximum, tarBytes } from "./limits";
import { type Range, ranges } from "./ranges";
import { revision, stale } from "./revision";

export { capacity, manifest, maximum, tarBytes } from "./limits";
export { revision, stale } from "./revision";

export async function plan(db: D1Database, query: URLSearchParams) {
  const requested = query.get("types")?.split(",") ?? names;

  if (!requested.every(isCollection)) {
    invalid("Tipo de exportação inválido.");
  }

  const version = await revision(db);
  const totals: Record<string, number> = {};
  const parts = [];

  for (const name of names.filter((name) => requested.includes(name))) {
    const groups = await ranges(db, name);
    totals[name] = groups.reduce((sum, group) => sum + group.count, 0);

    for (const group of groups) {
      parts.push(describe(name, group, parts.length + 1, version));
    }
  }

  if ((await revision(db)) !== version) {
    stale();
  }

  return { version: 1, revision: version, totals, parts };
}

function describe(
  section: CollectionName,
  group: Range,
  number: number,
  revision: string,
) {
  const { first, last, depth, count } = group;
  const bytes = tarBytes(manifest(section, number, revision), group.json, group.blobs);

  if (bytes > maximum) {
    throw new Failure(
      413,
      "EXPORT_RECORD_LIMIT",
      `O item ${first} da seção ${section} excede o limite de uma parte.`,
    );
  }

  const filename = `atlas-${String(number).padStart(5, "0")}-${section}.tar.gz`;
  const params = new URLSearchParams({
    section,
    first,
    last,
    depth: String(depth),
    number: String(number),
    revision,
    count: String(count),
    bytes: String(bytes),
  });

  return {
    number,
    section,
    count,
    bytes,
    filename,
    url: `/api/admin/export/part?${params}`,
  };
}
