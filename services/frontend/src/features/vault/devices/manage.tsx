import { useState } from "react";
import type { Profile } from "~/features/notebook/database";
import type { HandleError } from "~/features/notebook/shared";
import { Confirm } from "~/features/notebook/shared/confirm";
import type { RemoteState } from "~/features/vault";
import { remove } from "~/features/vault/account/manage";
import { Icon, PanelSummary } from "~/ui/elements";
import { DeviceCard } from "./card";
import { detach, disconnect, erase } from "./choices";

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
  const [open, setOpen] = useState(false);
  const [decision, setDecision] = useState<typeof erase>();
  const [error, setError] = useState("");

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
    <div className="nb-spaced">
      <div className="nb-devices">
        {(remote?.devices ?? [local.device]).map((device) => (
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
      <div className="nb-vault-tools">
        <button
          type="button"
          className="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Icon name="lock" size={17} />
          {open ? "Ocultar frase de sincronização" : "Mostrar frase de sincronização"}
        </button>
        {open && <p className="nb-phrase">{local.vault?.phrase}</p>}
        <details className="nb-fold disclosure" data-panel-colors>
          <PanelSummary className="press-feedback">
            Gerenciar vínculo e cofre
            <Icon name="down" size={16} />
          </PanelSummary>
          <div className="disclosure-content">
            <div className="actions">
              {[disconnect, erase].map((request) => (
                <button
                  type="button"
                  className="button"
                  onClick={() => choose(request)}
                  key={request.id}
                >
                  {request.action}
                </button>
              ))}
            </div>
          </div>
        </details>
      </div>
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
