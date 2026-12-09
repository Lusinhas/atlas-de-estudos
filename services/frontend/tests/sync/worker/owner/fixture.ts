import { afterAll, beforeEach, mock } from "bun:test";
import { IDBFactory } from "fake-indexeddb";

export const globals = [
  "window",
  "document",
  "location",
  "navigator",
  "caches",
  "indexedDB",
  "localStorage",
];
export const saved = globals.map((name) =>
  Object.getOwnPropertyDescriptor(globalThis, name),
);
export const root = {
  dataset: {} as Record<string, string | undefined>,
  hidden: false,
};
export const unregister = mock(async () => true);
export const dropped = mock(async (_name: string) => true);
export const visitor = "atlas-leituras-offline";
export const marks = new Map<string, string>();
export const storage = {
  get length() {
    return marks.size;
  },
  key: (index: number) => [...marks.keys()][index] ?? null,
  getItem: (key: string) => marks.get(key) ?? null,
  setItem: (key: string, value: string) => marks.set(key, value),
  removeItem: (key: string) => marks.delete(key),
};

export function define(name: string, value: unknown) {
  Object.defineProperty(globalThis, name, { configurable: true, value });
}

export async function stores() {
  const listed = await indexedDB.databases();

  return listed.map(({ name }) => name).sort();
}

export async function open(name: string) {
  const request = indexedDB.open(name);

  await new Promise((resolve) => {
    request.onsuccess = resolve;
  });
  request.result.close();
}

export function prepare() {
  beforeEach(async () => {
    const scope = "https://atlas.test/caderno/sem-rede/";
    const worker = { getRegistration: async () => ({ scope, unregister }) };

    define("window", new EventTarget());
    define("document", { documentElement: root });
    define("location", { pathname: "/entrar", origin: "https://atlas.test" });
    define("navigator", { serviceWorker: worker });
    define("caches", { delete: dropped });
    define("indexedDB", new IDBFactory());
    define("localStorage", storage);
    marks.clear();
    unregister.mockClear();
    dropped.mockClear();

    for (const name of [visitor, `${visitor}:student:ana`, `${visitor}:student:bia`]) {
      await open(name);
    }
  });

  afterAll(() => {
    globals.forEach((name, index) => {
      const original = saved[index];

      if (original) {
        Object.defineProperty(globalThis, name, original);
      } else {
        Reflect.deleteProperty(globalThis, name);
      }
    });
  });
}
