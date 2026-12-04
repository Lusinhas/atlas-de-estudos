import { digest, isRow } from "../../runtime";

export function fingerprint(value: unknown[]) {
  const encoded = JSON.stringify(value, (_, item: unknown) => {
    if (!isRow(item)) {
      return item;
    }

    return Object.fromEntries(
      Object.keys(item)
        .sort()
        .map((key) => [key, item[key]]),
    );
  });

  return digest(encoded);
}
