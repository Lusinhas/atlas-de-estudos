import { expect, test } from "bun:test";
import { openDB } from "idb";
import { recoverRewriteNotebook } from "../../src/local";
import { recoveryFixture, rewriteNote, stamp } from "./fixture";

test("recupera anotações locais mantendo os dados de origem", async () => {
  const original = rewriteNote("local", "Anotação da reescrita");
  const { db, source } = await recoveryFixture([original]);
  const rewrite = await openDB(source);

  try {
    await recoverRewriteNotebook(db, source);
    await recoverRewriteNotebook(db, source);

    expect(await db.get("records", ["note", "note-a"])).toMatchObject({
      value: original.value,
      dirty: false,
    });
    expect(await db.count("records")).toBe(1);
    expect(await rewrite.getAll("records")).toEqual([original]);
  } finally {
    db.close();
    rewrite.close();
  }
});

test("preserva os dois textos quando uma nota possui a mesma chave nas versões", async () => {
  const original = rewriteNote("local", "Anotação da reescrita");
  const { db, source } = await recoveryFixture([original]);

  try {
    const legacy = {
      collection: "note",
      recordId: "note-a",
      value: { text: "Anotação anterior" },
      updatedAt: stamp(),
      deletedAt: null,
      deviceId: "device-old",
      version: 1,
      dirty: true,
    } as const;
    await db.put("records", legacy);

    await recoverRewriteNotebook(db, source);
    await recoverRewriteNotebook(db, source);

    expect(await db.get("records", ["note", "note-a"])).toEqual(legacy);
    const rows = await db.getAll("records");
    expect(rows).toHaveLength(2);
    expect(rows[1]?.value).toEqual({
      title: "Nota de teste (cópia recuperada)",
      text: "Anotação da reescrita",
    });
  } finally {
    db.close();
  }
});
