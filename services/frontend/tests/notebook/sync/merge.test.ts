import { expect, test } from "bun:test";
import { IDBFactory } from "fake-indexeddb";
import { type Entry, openStore, read, transaction } from "~/features/notebook/database";
import { acknowledge, receive } from "~/features/notebook/sync/merge";

const note: Entry = {
  collection: "note",
  recordId: "question:77",
  value: { body: "Primeira versão" },
  deviceId: "este",
  updatedAt: "2026-07-01T10:00:00.000Z",
  deletedAt: null,
  version: 2,
  baseVersion: 1,
  dirty: true,
};

async function store() {
  Object.defineProperty(globalThis, "indexedDB", {
    configurable: true,
    value: new IDBFactory(),
  });

  return openStore("merge", 1, (db) => {
    db.createObjectStore("records", { keyPath: ["collection", "recordId"] });
  });
}

function rows(db: IDBDatabase) {
  return read<Entry[]>(db.transaction("records").objectStore("records").getAll());
}

test("uma edição remota guarda a versão local pendente como cópia", async () => {
  const db = await store();
  const remote = {
    ...note,
    value: { body: "Outro aparelho" },
    version: 3,
    dirty: false,
  };

  await transaction(db, ["records"], true, async (tx) => {
    await read(tx.objectStore("records").put(note));
    expect(await receive(tx, { ...remote, deviceId: "outro" }, "este")).toBe(true);
  });

  const [current, copy] = (await rows(db)).sort((a, b) => b.version - a.version);
  expect(current).toMatchObject({ value: { body: "Outro aparelho" }, dirty: false });
  expect(copy.recordId).toStartWith("question:77-copia-");
  expect(copy).toMatchObject({ value: note.value, dirty: true, baseVersion: 0 });
});

test("a mesma versão com os campos em outra ordem não cria cópia", async () => {
  const db = await store();
  const pending = { ...note, value: { body: "Texto", title: "Escala" } };
  const remote = { ...pending, value: { title: "Escala", body: "Texto" }, version: 3 };

  await transaction(db, ["records"], true, async (tx) => {
    await read(tx.objectStore("records").put(pending));
    await receive(tx, { ...remote, dirty: false }, "este");
  });

  expect(await rows(db)).toHaveLength(1);
});

test("a confirmação limpa o registro enviado e reabre o que mudou depois", async () => {
  const db = await store();
  const later = { ...note, recordId: "question:78", value: { body: "Editada" } };

  await transaction(db, ["records"], true, async (tx) => {
    await read(tx.objectStore("records").put(note));
    await read(tx.objectStore("records").put(later));
    await acknowledge(
      tx,
      [note, { ...later, value: { body: "Antes da edição" } }],
      {
        applied: [
          { id: "note:question:77", version: 2 },
          { id: "note:question:78", version: 5 },
        ],
        conflicts: [],
      },
      "este",
    );
  });

  const [sent, edited] = await rows(db);
  expect(sent).toMatchObject({ dirty: false, version: 2, baseVersion: 2 });
  expect(edited).toMatchObject({ dirty: true, version: 6, baseVersion: 5 });
});

test("um conflito traz a versão do servidor e conserva a local", async () => {
  const db = await store();
  const server = {
    id: "note:question:77",
    collection: "note",
    payload: { value: { body: "Servidor" }, updatedAt: note.updatedAt, deviceId: "x" },
    version: 4,
    updatedAt: 1_780_000_000,
    deleted: false,
  };

  await transaction(db, ["records"], true, async (tx) => {
    await read(tx.objectStore("records").put(note));
    await acknowledge(tx, [note], { applied: [], conflicts: [server] }, "este");
  });

  const saved = await rows(db);
  expect(saved).toHaveLength(2);
  expect(saved.find((row) => row.recordId === note.recordId)).toMatchObject({
    value: { body: "Servidor" },
    version: 4,
    dirty: false,
  });
});

test("sem confirmação do servidor a gravação continua pendente", async () => {
  const db = await store();

  await transaction(db, ["records"], true, async (tx) => {
    await read(tx.objectStore("records").put(note));
  });
  await expect(
    transaction(db, ["records"], true, (tx) =>
      acknowledge(tx, [note], { applied: [], conflicts: [] }, "este"),
    ),
  ).rejects.toThrow("não confirmou");
  expect((await rows(db))[0]).toMatchObject({ dirty: true });
});
