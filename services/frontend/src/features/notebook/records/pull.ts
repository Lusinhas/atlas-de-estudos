import { startSync } from "~/features/notebook/live";
import { account } from "~/features/notebook/profile";
import { type Phase, readStatus, watchStatus } from "~/features/notebook/sync";

const ended: ReadonlySet<Phase> = new Set(["failed", "offline", "expired", "full"]);

export function pulled(patience = 8_000) {
  if (!account()) {
    return Promise.resolve();
  }

  startSync();

  return new Promise<void>((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      stop();
      resolve();
    };
    const check = () => {
      const { phase, lastSyncAt } = readStatus();

      if (lastSyncAt || ended.has(phase)) {
        finish();
      }
    };
    const timer = setTimeout(finish, patience);
    const stop = watchStatus(check);

    check();
  });
}

export function followRecords<T>(read: () => Promise<T>, apply: (value: T) => void) {
  let active = true;
  const load = () => {
    void read().then((value) => active && apply(value));
  };

  void pulled().then(() => {
    if (active) {
      load();
      window.addEventListener("atlas-notebook", load);
    }
  });

  return () => {
    active = false;
    window.removeEventListener("atlas-notebook", load);
  };
}
