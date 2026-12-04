import "fake-indexeddb/auto";
import { expect, test } from "bun:test";

import {
  EntryConflict,
  notebook,
  readRevision,
  removeEntry,
  writeEntry,
} from "../../src";
import { database } from "../../src/app/client/local/storage";
import { refresh } from "../../src/app/client/updates/refresh";
import { stamp } from "../support";

test("a revisão exibida protege mudanças com o mesmo horário", async () => {
  const db = await database();
  const owner = await db.get("meta", "owner");
  const id = crypto.randomUUID();
  const key = ["progress", "lesson:" + id] as ["progress", string];
  const row = {
    collection: key[0],
    recordId: key[1],
    value: { completed: true },
    updatedAt: stamp,
    deviceId: "aparelho-a",
    version: 1,
    dirty: false,
    deletedAt: null,
  };

  try {
    await db.put("meta", { key: "owner", value: "caderno-a" });
    await db.put("records", row);
    await refresh();

    const visible = notebook.read().find((entry) => entry.recordId === id);
    const revision = (await readRevision("progress", id)).token;
    expect(visible?.revision).toBe(revision);

    for (const change of [{ version: 2 }, { deviceId: "aparelho-b" }]) {
      const updated = { ...row, ...change };

      await db.put("records", updated);
      await expect(removeEntry("progress", id, revision)).rejects.toBeInstanceOf(
        EntryConflict,
      );
      expect(await db.get("records", key)).toEqual(updated);
    }

    await db.put("records", row);
    await db.put("meta", { key: "owner", value: "caderno-b" });
    await expect(removeEntry("progress", id, revision)).rejects.toBeInstanceOf(
      EntryConflict,
    );
    expect(await db.get("records", key)).toEqual(row);
    await refresh();

    const current = notebook.read().find((entry) => entry.recordId === id);

    if (!current?.revision) {
      throw new Error("Ausente a revisão publicada do registro");
    }

    expect(current.revision).not.toBe(revision);
    await writeEntry({ ...current, value: { completed: false } }, current.revision);
    expect(await db.get("records", key)).not.toHaveProperty("revision");
    const refreshed = (await readRevision("progress", id)).token;
    await removeEntry("progress", id, refreshed);
    expect(notebook.read().some((entry) => entry.recordId === id)).toBe(false);
  } finally {
    await db.delete("records", key);

    if (owner) {
      await db.put("meta", owner);
    } else {
      await db.delete("meta", "owner");
    }

    await refresh();
  }
});
