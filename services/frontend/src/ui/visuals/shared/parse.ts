export function record(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  return value as Record<string, unknown>;
}

export function records(value: unknown): Record<string, unknown>[] {
  return list(value, (item) => record(item) ?? undefined);
}

export function text(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();

  return trimmed.length > 0 ? trimmed : undefined;
}

export function number(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

export function flag(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

export function point2(value: unknown): [number, number] | undefined {
  if (Array.isArray(value)) {
    if (value.length !== 2) {
      return undefined;
    }

    const x = number(value[0]);
    const y = number(value[1]);

    return x !== undefined && y !== undefined ? [x, y] : undefined;
  }

  const object = record(value);

  if (!object) {
    return undefined;
  }

  const x = number(object.x);
  const y = number(object.y);

  return x !== undefined && y !== undefined ? [x, y] : undefined;
}

export function point3(value: unknown): [number, number, number] | undefined {
  if (Array.isArray(value)) {
    if (value.length !== 3) {
      return undefined;
    }

    const x = number(value[0]);
    const y = number(value[1]);
    const z = number(value[2]);

    return x !== undefined && y !== undefined && z !== undefined
      ? [x, y, z]
      : undefined;
  }

  const object = record(value);

  if (!object) {
    return undefined;
  }

  const x = number(object.x);
  const y = number(object.y);
  const z = number(object.z);

  return x !== undefined && y !== undefined && z !== undefined ? [x, y, z] : undefined;
}

export function list<T>(value: unknown, read: (item: unknown) => T | undefined): T[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const items: T[] = [];

  for (const entry of value) {
    const parsed = read(entry);

    if (parsed !== undefined) {
      items.push(parsed);
    }
  }

  return items;
}
