import { useEffect, useRef, useState } from "react";
import { scheduleSync } from "~/features/sync/live";
import { useSyncStatus } from "~/features/sync/status";
import { Icon } from "~/ui/elements";

export function SyncNow({ describedBy }: { describedBy: string }) {
  const { phase } = useSyncStatus();
  const [asked, setAsked] = useState(false);
  const started = useRef(false);
  const offline = phase === "offline";

  useEffect(() => {
    if (!asked) {
      return;
    }

    if (phase === "syncing") {
      started.current = true;
    } else if (started.current || offline) {
      started.current = false;
      setAsked(false);
    }
  }, [asked, phase, offline]);

  function request() {
    if (asked) {
      return;
    }

    setAsked(true);
    scheduleSync(0);
  }

  return (
    <button
      type="button"
      className="button"
      disabled={offline}
      aria-busy={asked || undefined}
      aria-describedby={describedBy}
      onClick={request}
    >
      <Icon name="sync" size={16} />
      Sincronizar agora
    </button>
  );
}
