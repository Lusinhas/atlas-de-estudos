import { expect, test } from "bun:test";
import { read, transaction } from "~/features/sync/database";
import { acknowledge } from "~/features/sync/merge";
import { note, rows, store } from "./fixture";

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
