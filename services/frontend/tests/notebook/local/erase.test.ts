import { afterAll, beforeAll, expect, spyOn, test } from "bun:test";
import { IDBFactory } from "fake-indexeddb";
import { read, transaction } from "~/features/notebook/database";
import { entries, saveNote } from "~/features/notebook/local";
import { writeOwner } from "~/features/notebook/owner";
import { database } from "~/features/notebook/profile";
import { eraseNotebook } from "~/features/notebook/settings/erase";

const globals = ["window", "document", "indexedDB"] as const;
const saved = globals.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
const root = { dataset: { student: "ana" } as Record<string, string | undefined> };

beforeAll(() => {
  const values = {
    window: new EventTarget(),
    document: { documentElement: root },
    indexedDB: new IDBFactory(),
  };

  for (const [name, value] of Object.entries(values)) {
    Object.defineProperty(globalThis, name, { configurable: true, value });
  }

  writeOwner("ana");
});

afterAll(async () => {
  writeOwner("");
  await database().catch(() => undefined);

  globals.forEach((name, index) => {
    const original = saved[index];

    if (original) {
      Object.defineProperty(globalThis, name, original);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  });
});

test("apagar o caderno limpa a cópia do aparelho e pede a exclusão da conta", async () => {
  await saveNote("question", "77", "Anotação para apagar");
  const db = await database();
  await transaction(db, ["meta"], true, async (tx) => {
    await read(tx.objectStore("meta").put({ key: "sync", value: { cursor: "9" } }));
  });
  const remote = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({ ok: true }),
  );

  try {
    await eraseNotebook();

    const [url, options] = remote.mock.calls[0];
    expect(String(url)).toStartWith("/api/notebook?client=");
    expect(options).toMatchObject({ method: "DELETE" });
    expect(await entries()).toEqual([]);
    expect(
      await transaction(await database(), ["meta"], false, (tx) =>
        read(tx.objectStore("meta").get("sync")),
      ),
    ).toBeUndefined();
  } finally {
    remote.mockRestore();
  }
});
