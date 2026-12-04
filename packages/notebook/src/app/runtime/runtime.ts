import { changes, failure, refresh } from "../client";

import { Schedule } from "./schedule";

export function mountNotebook() {
  const tasks = new Schedule();
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const channel =
    typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel("atlas-vivo:caderno")
      : undefined;
  const wake = () => tasks.schedule(0);

  channel?.addEventListener("message", () => void refresh().catch(failure), options);

  for (const kind of ["focus", "online", "offline"]) {
    window.addEventListener(kind, wake, options);
  }

  for (const kind of ["edit", "link", "sync"]) {
    changes.addEventListener(
      kind,
      () => {
        channel?.postMessage(kind);

        if (kind === "edit") {
          tasks.schedule();
        }
      },
      options,
    );
  }

  const poll = setInterval(() => {
    if (document.visibilityState === "visible") {
      wake();
    }
  }, 60_000);

  wake();

  return () => {
    tasks.stop();
    clearInterval(poll);
    listeners.abort();
    channel?.close();
  };
}
