import { useEffect, useState } from "react";
import { useSyncStatus } from "~/features/notebook/sync";
import { Icon } from "~/ui/elements";
import { describe } from "./label";

const patience = 800;

export function SyncStatus() {
  const status = useSyncStatus();
  const slow = useLate(status.phase === "syncing" && !status.live, patience);
  const shown = describe(status, slow);

  return (
    <p
      className="nb-sync"
      data-attention={shown.attention || undefined}
      title={shown.attention ? undefined : shown.label}
    >
      <Icon name={shown.icon} size={16} />
      {shown.attention ? (
        <span>{shown.label}</span>
      ) : (
        <>
          {shown.short && (
            <span className="nb-sync-short" aria-hidden="true">
              {shown.short}
            </span>
          )}
          <span className="visually-hidden">{shown.label}</span>
        </>
      )}
    </p>
  );
}

function useLate(flag: boolean, delay: number) {
  const [late, setLate] = useState(false);

  useEffect(() => {
    if (!flag) {
      setLate(false);
      return;
    }

    const timer = setTimeout(() => setLate(true), delay);

    return () => clearTimeout(timer);
  }, [flag, delay]);

  return late;
}
