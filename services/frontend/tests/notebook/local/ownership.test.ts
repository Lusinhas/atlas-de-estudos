import { afterAll, beforeAll, expect, spyOn, test } from "bun:test";
import "fake-indexeddb/auto";
import { openStore, read, transaction } from "~/features/notebook/database";
import {
  activeOwner,
  entries,
  getNote,
  listAttempts,
  listRecords,
  saveAttempt,
  saveNote,
} from "~/features/notebook/local";
import { changeOwner, database, profile } from "~/features/notebook/profile";

const original = Object.getOwnPropertyDescriptor(globalThis, "window");

afterAll(() => {
  if (original) {
    Object.defineProperty(globalThis, "window", original);
  } else {
    Reflect.deleteProperty(globalThis, "window");
  }
});

const localNote = {
  owner: "local",
  collection: "note",
  recordId: "question:77",
  value: { body: "Anotação local", anchorLabel: "Questão de teste" },
  updatedAt: "2026-07-01T00:00:00.000Z",
  version: 1,
  deviceId: "local",
  deletedAt: null,
  pending: false,
  remoteVersion: 0,
};

beforeAll(async () => {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: new EventTarget(),
  });

  const db = await openStore("atlas-caderno", 1, (target) => {
    target.createObjectStore("meta");
    target
      .createObjectStore("records", {
        keyPath: ["owner", "collection", "recordId"],
      })
      .createIndex("owner", "owner");
  });
  await transaction(db, ["records"], true, async (tx) => {
    const store = tx.objectStore("records");

    store.add(localNote);
    await read(
      store.add({
        ...localNote,
        owner: "vault-qa",
        value: { body: "Anotação do cofre" },
      }),
    );
  });
  db.close();
});

test("recupera cada proprietário e impede uma gravação em aba desatualizada", async () => {
  const offline = await profile();

  expect(offline.owner).toBe("offline");
  expect(await getNote("question", "77")).toBe("Anotação local");
  const vault = { vaultId: "vault-qa", phrase: "synthetic", createdAt: "2026-07-01" };
  await changeOwner("offline", vault, offline.device);

  expect(await getNote("question", "77")).toBe("Anotação do cofre");
  expect(await activeOwner()).toBe("vault-qa");
  await expect(
    saveAttempt({ questionId: "simulada", choice: "D", correct: true }, offline.owner),
  ).rejects.toThrow("mudou");
  expect((await entries()).some((entry) => entry.collection === "answer")).toBe(false);
  await saveNote("question", "77", "Rascunho do cofre");
  await changeOwner(vault.vaultId);

  expect(await getNote("question", "77")).toBe("Anotação local");
  expect((await entries()).length).toBe(1);
  await changeOwner("offline", vault, offline.device);

  expect(await getNote("question", "77")).toBe("Rascunho do cofre");
  const db = await database();
  await transaction(db, ["meta"], true, async (tx) => {
    await read(
      tx.objectStore("meta").put({ key: "owner", value: "switched-elsewhere" }),
    );
  });

  await expect(saveNote("question", "99", "Outra conta")).rejects.toThrow("mudou");
  await expect(listRecords("progress")).rejects.toThrow("mudou");
  await expect(listAttempts()).rejects.toThrow("mudou");
  await transaction(db, ["meta"], true, async (tx) => {
    await read(tx.objectStore("meta").put({ key: "owner", value: vault.vaultId }));
  });
  await changeOwner(vault.vaultId);
});

test("consulta o progresso e as respostas pelo índice e conserva motivos importados", async () => {
  const db = await database();
  const fixtures = [
    { collection: "progress", recordId: "lida", value: { completed: true } },
    { collection: "progress", recordId: "removida", deletedAt: "2026-01-02" },
    { collection: "answer", recordId: "respondida", value: { correct: false } },
    { collection: "answer", recordId: "apagada", deletedAt: "2026-01-03" },
    {
      collection: "setting",
      recordId: "question-error:importada",
      value: { id: "respondida", reason: "cálculo", subjectId: "matematica" },
    },
  ];
  await transaction(db, ["records"], true, async (tx) => {
    for (const row of fixtures) {
      await read(tx.objectStore("records").add({ ...localNote, ...row }));
    }
  });

  const reads = spyOn(IDBIndex.prototype, "getAll");
  try {
    expect(await listRecords("progress")).toEqual([
      { id: "lida", value: { completed: true } },
    ]);
    expect(await listAttempts()).toMatchObject([
      {
        questionId: "respondida",
        correct: false,
        reason: "cálculo",
        subjectSlug: "matematica",
      },
    ]);
    expect(reads.mock.calls.map(([key]) => key)).toEqual([
      "progress",
      "answer",
      "setting",
    ]);
  } finally {
    reads.mockRestore();
    await transaction(db, ["records"], true, async (tx) => {
      for (const { collection, recordId } of fixtures) {
        await read(tx.objectStore("records").delete([collection, recordId]));
      }
    });
  }
});
