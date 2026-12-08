import { read, transaction } from "~/features/notebook/database";
import { accountChanged, scheduleSync, syncLock } from "~/features/notebook/live";
import { account, database } from "~/features/notebook/profile";
import { erase, isOwnerMismatch } from "~/features/notebook/sync";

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
