import { createHash } from "node:crypto";

export function digest(value: unknown): string {
  const serialized = JSON.stringify(value, (_key, entry: unknown) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return entry;
    }

    const record = entry as Record<string, unknown>;

    return Object.fromEntries(
      Object.keys(record)
        .sort()
        .map((key) => [key, record[key]]),
    );
  });

  if (serialized === undefined) {
    throw new TypeError("O checksum requer um valor JSON.");
  }

  return createHash("sha256").update(serialized).digest("hex");
}
