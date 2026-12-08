import { read, transaction } from "~/features/notebook/database";
import { accountChanged, scheduleSync } from "~/features/notebook/live";
import { account, database } from "~/features/notebook/profile";
import { erase, isOwnerMismatch } from "~/features/notebook/sync";

export async function eraseNotebook() {
  const owner = account() ?? "";
  const db = await database();

  await transaction(db, ["records", "meta"], true, async (tx) => {
    await read(tx.objectStore("records").clear());
    await read(tx.objectStore("meta").delete("sync"));
  });
  await erase(owner).catch(refuse);
  window.dispatchEvent(new Event("atlas-notebook"));
  scheduleSync(0);
}

function refuse(error: unknown): never {
  if (isOwnerMismatch(error)) {
    accountChanged();
  }

  throw error;
}
