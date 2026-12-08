import { read, transaction } from "~/features/notebook/database";
import { scheduleSync } from "~/features/notebook/live";
import { database } from "~/features/notebook/profile";
import { erase } from "~/features/notebook/sync";

export async function eraseNotebook() {
  const db = await database();

  await transaction(db, ["records", "meta"], true, async (tx) => {
    await read(tx.objectStore("records").clear());
    await read(tx.objectStore("meta").delete("sync"));
  });
  await erase();
  window.dispatchEvent(new Event("atlas-notebook"));
  scheduleSync(0);
}
