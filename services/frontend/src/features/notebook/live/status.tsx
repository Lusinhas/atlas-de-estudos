import { useSyncStatus } from "~/features/notebook/sync";
import { Icon } from "~/ui/elements";
import { describe } from "./label";

export function SyncNotice() {
  const shown = describe(useSyncStatus());

  return shown.attention ? (
    <p className="nb-sync notice warning" role="status">
      <Icon name={shown.icon} size={16} />
      <span>{shown.label}</span>
    </p>
  ) : null;
}

export function SyncSummary() {
  const shown = describe(useSyncStatus());

  return (
    <span className="nb-sync-state" data-attention={shown.attention || undefined}>
      <Icon name={shown.icon} size={16} />
      <span key={shown.label} className="arrive">
        {shown.label}
      </span>
    </span>
  );
}
