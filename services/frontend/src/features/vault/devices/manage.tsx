import { useState } from "react";
import type { Profile } from "~/features/notebook/database";
import { Confirm, type HandleError } from "~/features/notebook/shared";
import type { RemoteState } from "~/features/vault";
import { remove } from "~/features/vault/account/manage";
import { DeviceCard } from "./card";
import { type Confirmation, Danger, detach } from "./danger";
import { Phrase } from "./phrase";

type Props = {
  local: Profile;
  remote?: RemoteState;
  execute: (
    operation: () => Promise<void>,
    message: string,
    handleError?: HandleError,
  ) => void;
  busy: boolean;
};

export function Manage({ local, remote, execute, busy }: Props) {
  const [decision, setDecision] = useState<Confirmation>();
  const [error, setError] = useState("");
  const devices = remote?.devices ?? [local.device];

  function choose(request?: Confirmation) {
    setError("");
    setDecision(request);
  }

  function confirm() {
    if (!decision) {
      return;
    }

    setError("");
    execute(
      async () => {
        await remove(local, decision.id);
        choose();
      },
      "Vínculo atualizado.",
      (cause) => {
        setError(cause.message);
        return true;
      },
    );
  }

  return (
    <div className="nb-manage">
      <div className="nb-devices">
        {devices.map((device) => (
          <DeviceCard
            device={device}
            local={local}
            busy={busy}
            execute={execute}
            onRemove={() => choose(detach(device))}
            key={device.id}
          />
        ))}
      </div>
      <Phrase phrase={local.vault?.phrase} />
      <Danger choose={choose} />
      {decision && (
        <Confirm
          key={decision.id}
          {...decision}
          dismiss={() => choose()}
          confirm={confirm}
          busy={busy}
          error={error}
        />
      )}
    </div>
  );
}
