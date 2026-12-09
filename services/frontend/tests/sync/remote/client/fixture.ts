import { afterEach } from "bun:test";

export const original = globalThis.fetch;

export function capture(reply: unknown, status = 200) {
  const calls: { url: string; init?: RequestInit }[] = [];

  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(reply), { status });
  }) as typeof fetch;

  return calls;
}

export function prepare() {
  afterEach(() => {
    globalThis.fetch = original;
  });
}
