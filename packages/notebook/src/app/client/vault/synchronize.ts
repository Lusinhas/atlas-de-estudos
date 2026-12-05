import { cycle, unlock } from "../../../sync";
import { database } from "../local/storage";
import { exclusive } from "../updates/queue";
import { refresh } from "../updates/refresh";
import { changed, display, displayFor, failure } from "../updates/state";

let running: Promise<void> | undefined;

export function sync(): Promise<void> {
  running ??= exclusive(async () => {
    display({ status: "Sincronizando…" });
    let info: Awaited<ReturnType<typeof cycle>> | undefined;

    try {
      const session = await unlock(await database());
      info = await cycle(session);
    } catch (error) {
      failure(error);
      throw error;
    } finally {
      await refresh();

      if (info) {
        displayFor(info.vaultId, {
          status: "Sincronizado",
          devices: info.devices,
        });
      }

      changed("sync");
    }
  }).finally(() => {
    running = undefined;
  });

  return running;
}
