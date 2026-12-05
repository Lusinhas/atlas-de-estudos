import { expect, test } from "bun:test";
import { EntryConflict } from "../../src";
import { attach, Records, storedRevision, unlink } from "../../src/local";
import { prepare } from "../../src/sync";
import { fixture } from "../support";

test("uma revisão vazia pertence ao caderno em que foi lida", async () => {
  const { db, device } = await fixture();
  const entry = {
    collection: "essay",
    recordId: "tema",
    value: "Do cofre A",
  } as const;
  const records = new Records(db);
  const previous = await storedRevision(db, ["essay", "tema"]);

  await unlink(db);
  const other = await prepare();
  await attach(db, device, other.credentials.vaultId, other.phrase);

  await expect(
    records.edit(entry, device.id, false, previous.token),
  ).rejects.toBeInstanceOf(EntryConflict);
  expect(await records.list()).toBeEmpty();
  db.close();
});
