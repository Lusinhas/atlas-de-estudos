import { useState } from "react";
import type { Profile } from "~/features/notebook/database";
import { Confirm } from "~/features/notebook/shared/confirm";
import type { RemoteState } from "~/features/vault";
import { remove } from "~/features/vault/account/manage";
import { Icon } from "~/ui/elements";
import { DeviceCard } from "./card";
import { detach, disconnect, erase } from "./choices";

type Props = {
  local: Profile;
  remote?: RemoteState;
  execute: (operation: () => Promise<void>, message: string) => void;
  busy: boolean;
  message: string;
};

export function Manage({ local, remote, execute, busy, message }: Props) {
  const [open, setOpen] = useState(false);
  const [decision, setDecision] = useState<typeof erase>();
  const [attempted, setAttempted] = useState(false);

  function choose(request?: typeof erase) {
    setAttempted(false);
    setDecision(request);
  }

  function confirm() {
    if (!decision) {
      return;
    }

    setAttempted(true);
    execute(async () => {
      await remove(local, decision.id);
      choose();
    }, "Vínculo atualizado.");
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
      <button
        type="button"
        className="button primary"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? "Ocultar frase de sincronização" : "Mostrar frase de sincronização"}
      </button>
      {open && <p className="nb-phrase">{local.vault?.phrase}</p>}
      <details className="nb-fold">
        <summary>
          Gerenciar vínculo e cofre
          <Icon name="down" size={16} />
        </summary>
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
      </details>
      {decision && (
        <Confirm
          {...decision}
          cancel={() => choose()}
          confirm={confirm}
          busy={busy}
          error={attempted ? message : ""}
        />
      )}
    </div>
  );
}
