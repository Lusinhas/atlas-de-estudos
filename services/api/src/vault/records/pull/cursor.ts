import { body, type Context, invalid } from "../../../runtime";

export async function pullParams(ctx: Context) {
  if (ctx.request.method === "GET") {
    return ctx.query;
  }

  const data = await body(ctx.request, 8192);
  const query = new URLSearchParams();

  for (const key of ["cofreId", "limite", "cursor"]) {
    if (data[key] !== undefined) {
      query.set(key, String(data[key]));
    }
  }

  return query;
}

export function encode(text: string) {
  const bytes = new TextEncoder().encode(text);
  const binary = String.fromCharCode(...bytes);

  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function decode(cursor: string | null): string[] {
  if (!cursor) {
    return [];
  }

  if (cursor.length > 1600) {
    invalid("Cursor inválido.");
  }

  try {
    const binary = atob(cursor.replaceAll("-", "+").replaceAll("_", "/"));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));

    if (
      Array.isArray(data) &&
      data.length === 3 &&
      data.every((part) => typeof part === "string")
    ) {
      return data;
    }
  } catch {
    invalid("Cursor inválido.");
  }

  return invalid("Cursor inválido.");
}
