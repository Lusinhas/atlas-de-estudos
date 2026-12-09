import { expect, test } from "bun:test";
import { read, transaction } from "~/features/sync/database";
import { acknowledge, receive } from "~/features/sync/merge";
import { note, rows, store } from "./fixture";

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
