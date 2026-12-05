import { activateLocalCopy, rewriteProfile, storedVault } from "../../../local";
import { recoverConnection } from "../../../sync";
import { database } from "../local/storage";
import { exclusive } from "../updates/queue";
import { refresh } from "../updates/refresh";
import { changed } from "../updates/state";
import { sync } from "./synchronize";

export function openLocalNotebook(id: string) {
  return exclusive(async () => {
    await activateLocalCopy(await database(), id);
    await refresh();
    changed("link");
  });
}

export async function hasRewriteConnection() {
  return !(await storedVault(await database())) && Boolean(await rewriteProfile());
}

export async function restoreRewriteConnection() {
  await exclusive(async () => {
    await recoverConnection(await database());
    await refresh();
    changed("link");
  });

  await sync();
}
