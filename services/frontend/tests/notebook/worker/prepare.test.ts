import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { cacheName, readerUrl } from "~/features/notebook/worker/policy";
import { prepareShell } from "~/features/notebook/worker/prepare";

const saved = Object.getOwnPropertyDescriptor(globalThis, "caches");
let stored: Map<string, Set<string>>;

beforeEach(() => {
  stored = new Map([[cacheName, new Set([readerUrl("geo"), "/modules/app.js"])]]);
  Object.defineProperty(globalThis, "caches", { configurable: true, value: storage() });
});

afterEach(() => {
  if (saved) {
    Object.defineProperty(globalThis, "caches", saved);
  } else {
    Reflect.deleteProperty(globalThis, "caches");
  }
});

test("uma falha passageira do servidor só tira do cache a aula pedida", async () => {
  const remote = spyOn(globalThis, "fetch").mockResolvedValue(
    new Response("", { status: 503 }),
  );

  try {
    await expect(prepareShell("algebra")).rejects.toThrow("exige uma conexão");
    expect([...(stored.get(cacheName) ?? [])]).toEqual([
      readerUrl("geo"),
      "/modules/app.js",
    ]);
  } finally {
    remote.mockRestore();
  }
});

test("um leitor com dados de conta apaga todo o cache do leitor", async () => {
  const remote = spyOn(globalThis, "fetch").mockResolvedValue(
    new Response('<html data-student="ana" data-session="student"></html>', {
      headers: { "x-atlas-offline": "public" },
    }),
  );

  try {
    await expect(prepareShell("algebra")).rejects.toThrow();
    expect(stored.has(cacheName)).toBe(false);
  } finally {
    remote.mockRestore();
  }
});

function storage() {
  const open = async (name: string) => {
    const entries = stored.get(name) ?? new Set<string>();

    stored.set(name, entries);

    return {
      delete: async (key: string) => entries.delete(String(key)),
      addAll: async (keys: string[]) => {
        for (const key of keys) {
          entries.add(key);
        }
      },
      put: async (key: string) => entries.add(String(key)),
    };
  };

  return { open, delete: async (name: string) => stored.delete(name) };
}
