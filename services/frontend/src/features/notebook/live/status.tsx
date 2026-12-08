import { useSyncStatus } from "~/features/notebook/sync";
import { Icon } from "~/ui/elements";
import { describe } from "./label";

export function SyncStatus() {
  const shown = describe(useSyncStatus());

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
