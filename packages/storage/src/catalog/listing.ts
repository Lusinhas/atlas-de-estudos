import { requireCatalogKey } from "../keys";
import type { MediaAsset, MediaBinding } from "./types";

type ListBinding = Pick<MediaBinding, "list">;
type Row = Pick<MediaAsset, "key">;

export async function inventory(
  binding: ListBinding,
  rows: readonly Row[],
  sourcePrefix = "",
): Promise<Map<string, number>> {
  const keys = rows.map(({ key }) => {
    requireCatalogKey(key);

    return key;
  });

  return inventoryKeys(binding, keys, sourcePrefix);
}

export async function inventoryKeys(
  binding: ListBinding,
  keys: readonly string[],
  sourcePrefix = "",
): Promise<Map<string, number>> {
  const pending = new Set(keys);
  const sizes = new Map<string, number>();

  if (!pending.size) {
    return sizes;
  }

  const prefix = sourcePrefix + directory(pending);

  for await (const page of pages(binding, prefix)) {
    for (const entry of page) {
      const key = entry.key.slice(sourcePrefix.length);

      if (entry.key.startsWith(sourcePrefix) && pending.delete(key)) {
        sizes.set(key, entry.size);
      }
    }

    if (!pending.size) {
      break;
    }
  }

  return sizes;
}

function directory(keys: Set<string>): string {
  let prefix: string | undefined;

  for (const key of keys) {
    prefix ??= key.slice(0, key.lastIndexOf("/") + 1);

    while (!key.startsWith(prefix)) {
      prefix = prefix.slice(0, prefix.lastIndexOf("/", prefix.length - 2) + 1);
    }
  }

  return prefix ?? "";
}

async function* pages(binding: ListBinding, prefix: string) {
  const visited = new Set<string>();
  let cursor: string | undefined;

  while (true) {
    const page = await binding.list({ prefix, cursor, limit: 1000 });
    yield page.objects;

    if (!page.truncated) {
      return;
    }

    cursor = page.cursor;

    if (!cursor || visited.has(cursor)) {
      throw new Error("O R2 não avançou o cursor da listagem.");
    }

    visited.add(cursor);
  }
}
