import { useState } from "react";
import type { Profile } from "~/features/notebook/database";
import { Confirm, type HandleError } from "~/features/notebook/shared";
import type { RemoteState } from "~/features/vault";
import { remove } from "~/features/vault/account/manage";
import { Icon, PanelSummary } from "~/ui/elements";
import { DeviceCard } from "./card";
import { detach, disconnect, erase } from "./choices";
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
  const [decision, setDecision] = useState<typeof erase>();
  const [error, setError] = useState("");
  const devices = remote?.devices ?? [local.device];

  function choose(request?: typeof erase) {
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
      <details className="disclosure nb-panel nb-danger">
        <PanelSummary>
          <Icon name="shield" size={16} />
          Gerenciar vínculo e cofre
          <Icon name="down" size={16} />
        </PanelSummary>
        <div className="disclosure-content">
          <div className="nb-panel-body">
            {[disconnect, erase].map((request) => (
              <div className="nb-danger-row" key={request.id}>
                <p>{request.hint}</p>
                <button
                  type="button"
                  className={request === erase ? "button danger" : "button"}
                  onClick={() => choose(request)}
                >
                  {request.action}
                </button>
              </div>
            ))}
          </div>
        </div>
      </details>
      {decision && (
        <Confirm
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
