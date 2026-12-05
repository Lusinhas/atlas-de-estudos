import { activateLocalCopy } from "../../../local";
import { database } from "../local/storage";
import { exclusive } from "../updates/queue";
import { refresh } from "../updates/refresh";
import { changed } from "../updates/state";

export function openLocalNotebook(id: string) {
  return exclusive(async () => {
    await activateLocalCopy(await database(), id);
    await refresh();
    changed("link");
  });
}
