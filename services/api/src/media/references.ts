export const assetReferenceFields = [
  "key",
  "assetKey",
  "assetId",
  "coverAssetId",
  "assetRef",
] as const;
const referenceFields = new Set<string>(assetReferenceFields);

export function references(documents: unknown[]) {
  const pending = [...documents];
  const visited = new WeakSet<object>();
  const found = new Set<string>();

  while (pending.length) {
    const value = pending.pop();

    if (!value || typeof value !== "object" || visited.has(value)) {
      continue;
    }

    visited.add(value);

    for (const [field, child] of Object.entries(value)) {
      if (typeof child === "string" && referenceFields.has(field)) {
        found.add(child);
      } else if (child && typeof child === "object") {
        pending.push(child);
      }
    }
  }

  return [...found];
}
