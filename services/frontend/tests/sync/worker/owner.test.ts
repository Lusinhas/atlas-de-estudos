import { afterAll, beforeEach, expect, mock, test } from "bun:test";
import { IDBFactory } from "fake-indexeddb";
import { guardOffline, readOwner, settle, writeOwner } from "~/features/sync/owner";

const globals = [
  "window",
  "document",
  "location",
  "navigator",
  "caches",
  "indexedDB",
  "localStorage",
];
const saved = globals.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
const root = { dataset: {} as Record<string, string | undefined>, hidden: false };
const unregister = mock(async () => true);
const dropped = mock(async (_name: string) => true);
const visitor = "atlas-leituras-offline";
const marks = new Map<string, string>();
const storage = {
  get length() {
    return marks.size;
  },
  key: (index: number) => [...marks.keys()][index] ?? null,
  getItem: (key: string) => marks.get(key) ?? null,
  setItem: (key: string, value: string) => marks.set(key, value),
  removeItem: (key: string) => marks.delete(key),
};

function define(name: string, value: unknown) {
  Object.defineProperty(globalThis, name, { configurable: true, value });
}

async function stores() {
  const listed = await indexedDB.databases();

  return listed.map(({ name }) => name).sort();
}

async function open(name: string) {
  const request = indexedDB.open(name);

  await new Promise((resolve) => {
    request.onsuccess = resolve;
  });
  request.result.close();
}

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

test("a saída da conta tira o leitor e as leituras guardadas pelas contas", async () => {
  writeOwner("ana");
  storage.setItem("atlas-download-removed:geo:student:ana", "1");
  storage.setItem("atlas-download-removed:geo", "1");
  await settle("", false);

  expect(readOwner()).toBe("");
  expect([...marks.keys()].sort()).toEqual([
    "atlas-download-removed:geo",
    "atlas-offline-owner",
  ]);
  expect(unregister).toHaveBeenCalledTimes(1);
  expect(dropped.mock.calls.map(([name]) => name).sort()).toEqual([
    "atlas-reader-independent-v1",
    "atlas-reader-public-v2",
  ]);
  expect(await stores()).toEqual([visitor]);
});

test("a limpeza interrompida pela navegação fica marcada até terminar", async () => {
  let finish = () => {};
  unregister.mockImplementationOnce(
    () => new Promise((resolve) => (finish = () => resolve(true))),
  );
  writeOwner("ana");
  const leaving = settle("", false);

  expect(readOwner()).toBe("");
  expect(marks.get("atlas-offline-purge")).toBe("1");

  await Bun.sleep(0);
  finish();
  await leaving;

  expect(marks.has("atlas-offline-purge")).toBe(false);
});

test("a página seguinte refaz a limpeza que a navegação interrompeu", async () => {
  writeOwner("");
  storage.setItem("atlas-offline-purge", "1");
  await settle("", false);

  expect(unregister).toHaveBeenCalledTimes(1);
  expect(dropped).toHaveBeenCalledWith("atlas-reader-public-v2");
  expect(marks.has("atlas-offline-purge")).toBe(false);
});

test("outra conta no aparelho troca o dono e apaga as leituras da anterior", async () => {
  writeOwner("ana");
  await settle("bia", false);

  expect(readOwner()).toBe("bia");
  expect(unregister).toHaveBeenCalledTimes(1);
  expect(await stores()).toEqual([visitor, `${visitor}:student:bia`]);
});

test("entrar depois de visitar conserva o leitor público do aparelho", async () => {
  writeOwner("");
  await settle("bia", false);

  expect(unregister).not.toHaveBeenCalled();
  expect(dropped).not.toHaveBeenCalled();
  expect(await stores()).toEqual([visitor, `${visitor}:student:bia`]);
});

test("na instalação protegida, quem não entrou nunca fica com o leitor", async () => {
  writeOwner("");
  await settle("", true);

  expect(unregister).toHaveBeenCalledTimes(1);
  expect(await stores()).toEqual([visitor]);
});

test("o leitor sem rede resolve a sessão por conta própria", () => {
  writeOwner("ana");
  define("location", { pathname: "/caderno/sem-rede/leitor.html" });
  guardOffline(false);

  expect(readOwner()).toBe("ana");
});
