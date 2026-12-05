import { database } from "../../app/client/local/storage";
import { refresh } from "../../app/client/updates/refresh";
import { changed } from "../../app/client/updates/state";
import { activeOwner, readProfile } from "../../local";
import { type Mode, type Scope, StudyStore } from "./store";

type Work<T> = (store: StudyStore) => Promise<T>;

export const inspectStudy = <T>(work: Work<T>) => run("readonly", work);

export const updateStudy = <T>(work: Work<T>) => run("readwrite", work);

async function run<T>(mode: Mode, work: Work<T>) {
  const db = await database();
  const tx = db.transaction<Scope, Mode>(["records", "meta"], mode);

  try {
    const meta = tx.objectStore("meta");
    const owner = await activeOwner(meta);
    const device =
      mode === "readwrite" ? readProfile(await meta.get("device")) : undefined;
    const store = new StudyStore(tx, owner, device?.id);
    const result = await work(store);

    await tx.done;

    if (store.updated) {
      changed("edit");
      await refresh();
    }

    return result;
  } catch (error) {
    try {
      tx.abort();
    } catch {}

    await tx.done.catch(() => undefined);
    throw error;
  }
}
