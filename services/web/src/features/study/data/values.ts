export type RecordData = Record<string, unknown>;

export function object(value: unknown): RecordData {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as RecordData)
    : {};
}

export function array(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export function entries(value: unknown): RecordData[] {
  return array(value)
    .map(object)
    .filter((row) => Object.keys(row).length > 0);
}

export function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function firstText(...values: unknown[]) {
  return values.map(text).find(Boolean) ?? "";
}

export function identifier(value: unknown): string {
  return typeof value === "number" && Number.isFinite(value)
    ? String(value)
    : text(value);
}

export function integer(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function unwrapped(data: RecordData, key: string): RecordData {
  return data[key] && typeof data[key] === "object" ? object(data[key]) : data;
}

export function src(value: unknown): string | undefined {
  const url = text(value).trim();

  if (/[\t\r\n\\]/.test(url)) {
    return undefined;
  }

  if (url.startsWith("/") && !url.startsWith("//")) {
    return url;
  }

  try {
    const parsed = new URL(url);

    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.href
      : undefined;
  } catch {
    return undefined;
  }
}
