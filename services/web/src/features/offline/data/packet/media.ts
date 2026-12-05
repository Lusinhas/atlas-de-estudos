import { integer, object } from "../../../study/data/values";

export interface Asset {
  url: string;
  bytes: number;
}

export interface SavedAsset {
  lesson: string;
  url: string;
  body: Blob;
}

const prefix = "/api/acervo/";

export function mediaPath(value: unknown) {
  if (
    typeof value === "string" &&
    value.startsWith(prefix) &&
    value
      .slice(prefix.length)
      .split("/")
      .every((part) => /^[a-zA-Z0-9._-]+$/.test(part) && part !== "." && part !== "..")
  ) {
    return value;
  }
}

export function collectMedia(...documents: unknown[]) {
  const assets = new Map<string, Asset>();
  for (const document of documents) {
    inspect(document, assets);
  }

  return [...assets.values()];
}

export function forOfflineLesson<Value>(document: Value, id: string): Value {
  const query = new URLSearchParams({ "aula-offline": id });
  const copy = JSON.stringify(document, (field, value: unknown) => {
    const media = ["url", "src", "href"].includes(field) && mediaPath(value);

    return media ? `${media}?${query}` : value;
  });

  return JSON.parse(copy) as Value;
}

function inspect(value: unknown, assets: Map<string, Asset>) {
  if (Array.isArray(value)) {
    for (const part of value) {
      inspect(part, assets);
    }

    return;
  }

  const row = object(value);
  for (const field of ["url", "src", "href"]) {
    const url = mediaPath(row[field]);

    if (url) {
      const bytes = Math.max(0, integer(row.bytes), assets.get(url)?.bytes ?? 0);
      assets.set(url, { url, bytes });
    }
  }

  for (const part of Object.values(row)) {
    inspect(part, assets);
  }
}
