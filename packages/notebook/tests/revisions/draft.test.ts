import "fake-indexeddb/auto";
import { expect, test } from "bun:test";
import { EntryConflict, readRevision, removeEntry, writeEntry } from "../../src";
import { openNotebook } from "../../src/local";

test("a exclusão exige a revisão lida e invalida as versões antigas", async () => {
  const collection = "essay";
  const recordId = crypto.randomUUID();
  const entry = {
    collection,
    recordId,
    value: { text: "Primeira versão" },
  } as const;
  const db = await openNotebook();

  try {
    const empty = await readRevision(collection, recordId);
    await writeEntry(entry, empty.token);
    const first = await readRevision(collection, recordId);

    await expect(writeEntry(entry, empty.token)).rejects.toBeInstanceOf(EntryConflict);
    await expect(removeEntry(collection, recordId, empty.token)).rejects.toBeInstanceOf(
      EntryConflict,
    );
    expect(await readRevision(collection, recordId)).toEqual(first);

    await removeEntry(collection, recordId, first.token);
    const deleted = await readRevision(collection, recordId);
    expect(deleted.entry).toBeUndefined();
    expect(deleted.token).not.toBe(empty.token);

    await expect(writeEntry(entry, first.token)).rejects.toMatchObject({
      current: deleted,
    });
    await expect(writeEntry(entry, empty.token)).rejects.toBeInstanceOf(EntryConflict);
    await writeEntry(entry, deleted.token);

    await expect(removeEntry(collection, recordId, first.token)).rejects.toBeInstanceOf(
      EntryConflict,
    );
    expect((await readRevision(collection, recordId)).entry?.value).toEqual(
      entry.value,
    );
  } finally {
    await removeEntry(collection, recordId);
    await db.delete("records", [collection, recordId]);
    db.close();
  }
});
