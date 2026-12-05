import { expect, test } from "bun:test";
import {
  activateLocalCopy,
  attach,
  localCopies,
  recoverRewriteNotebook,
} from "../../src/local";
import { recoveryFixture, rewriteNote } from "./fixture";

test("recupera uma cópia de cada cofre sem mesclar os registros", async () => {
  const ownerA = "0123456789ABCDEFGHJKMNPQRS";
  const ownerB = "1123456789ABCDEFGHJKMNPQRS";
  const { db, source } = await recoveryFixture([
    rewriteNote(ownerA, "Anotação de A"),
    rewriteNote(ownerB, "Anotação de B"),
  ]);

  try {
    await recoverRewriteNotebook(db, source);

    expect(await db.count("records")).toBe(0);
    const tx = db.transaction(["meta", "records", "archives"]);
    const copies = await localCopies(tx, null);
    expect(copies.map((copy) => copy.id)).toEqual(["offline", ownerA, ownerB]);

    await activateLocalCopy(db, ownerA);
    expect((await db.get("records", ["note", "note-a"]))?.value).toMatchObject({
      text: "Anotação de A",
    });
    await activateLocalCopy(db, ownerB);
    expect((await db.get("records", ["note", "note-a"]))?.value).toMatchObject({
      text: "Anotação de B",
    });
    await activateLocalCopy(db, "offline");
    expect(await db.count("records")).toBe(0);
  } finally {
    db.close();
  }
});

test("vincular um cofre não incorpora notas locais importadas", async () => {
  const owner = "0123456789ABCDEFGHJKMNPQRS";
  const { db, source } = await recoveryFixture([
    rewriteNote("local", "Anotação sem cofre"),
  ]);

  try {
    await recoverRewriteNotebook(db, source);
    await attach(db, { id: "device-a", name: "Teste", platform: "" }, owner, "phrase");

    expect(await db.count("records")).toBe(0);
    expect(await db.get("archives", ["offline", "note", "note-a"])).toMatchObject({
      value: { text: "Anotação sem cofre" },
    });
  } finally {
    db.close();
  }
});
