import { expect, test } from "bun:test";
import { importStudy } from "../../src/local";
import { fixture, stamp } from "../support";

test("migra o legado em uma transação sem ressuscitar um item apagado", async () => {
  const { db, device, records } = await fixture();
  const note = { id: "apagada", body: "anotação antiga" };
  const answer = { questionId: "biologia", choice: "C", answeredAt: stamp };
  const entries = new Map([
    [
      "atlas-vivo:study:v1",
      JSON.stringify({
        answers: { biologia: answer },
        notes: [note],
        checklist: { revisao: false },
        drafts: { esboco: { text: "rascunho" } },
        trainings: { tempo: {} },
        lessons: { solo: { completedAt: stamp } },
      }),
    ],
  ]);
  const storage = {
    getItem: (key: string) => entries.get(key) ?? null,
    removeItem: (key: string) => {
      entries.delete(key);
    },
  };

  await records.edit(
    { collection: "note", recordId: note.id, value: null },
    device.id,
    true,
  );
  await importStudy(db, device.id, storage);
  await importStudy(db, device.id, storage);

  expect(entries.size).toBe(0);
  expect(await db.count("records")).toBe(6);
  expect(await db.get("records", ["note", note.id])).toMatchObject({ value: null });
  expect(await db.get("records", ["answer", "biologia"])).toMatchObject({
    value: answer,
    updatedAt: stamp,
    dirty: true,
  });
  expect((await db.get("records", ["setting", "checklist:revisao"]))?.value).toBe(
    false,
  );
  db.close();
});

test("mantém o legado danificado e libera o caderno", async () => {
  const { db, device } = await fixture();
  let removed = false;
  const storage = {
    getItem: () => "{",
    removeItem: () => {
      removed = true;
    },
  };

  await importStudy(db, device.id, storage);

  expect(removed).toBe(false);
  expect(await db.get("meta", "study:migrated:v1")).toBeUndefined();
  db.close();
});
