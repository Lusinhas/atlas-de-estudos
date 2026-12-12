import { erase, isOwnerMismatch } from "~/features/sync/client";
import { read, transaction } from "~/features/sync/database";
import { scheduleSync } from "~/features/sync/live";
import { account, database } from "~/features/sync/profile";
import { accountChanged, syncLock } from "./session";

export async function eraseNotebook() {
  const owner = account() ?? "";

  await syncLock(owner, () => wipe(owner));
  window.dispatchEvent(new Event("atlas-notebook"));
  scheduleSync(0);
}

async function wipe(owner: string) {
  await erase(owner).catch(refuse);

  const db = await database();
  const sync = { cursor: null, account: true, epoch: crypto.randomUUID() };

  await transaction(db, ["records", "meta"], true, async (tx) => {
    await read(tx.objectStore("records").clear());
    await read(tx.objectStore("meta").put({ key: "sync", value: sync }));
  });
}

function refuse(error: unknown): never {
  if (isOwnerMismatch(error)) {
    accountChanged();
  }

  throw error;
}
