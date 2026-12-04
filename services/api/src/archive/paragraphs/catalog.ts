import entries from "../../../resources/paragraphs.json";

export type Rules = Record<string, number[]>;
const catalog: Record<string, Rules> = entries;

export function rulesForSource(key: unknown) {
  return typeof key === "string" && Object.hasOwn(catalog, key)
    ? catalog[key]
    : undefined;
}
