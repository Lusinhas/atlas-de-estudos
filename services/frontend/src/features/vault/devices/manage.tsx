import { type ReactNode, type RefObject, useState } from "react";
import type { Profile } from "~/features/notebook/database";
import { Box } from "~/features/notebook/layout";
import { Confirm, type HandleError } from "~/features/notebook/shared";
import type { RemoteState } from "~/features/vault";
import { remove } from "~/features/vault/account/manage";
import { type Confirmation, Danger, detach } from "./danger";
import { Phrase } from "./phrase";
import { DeviceRow } from "./row";

type Execute = (
  operation: () => Promise<void>,
  message: string,
  handleError?: HandleError,
) => void;

type Props = {
  heading: RefObject<HTMLHeadingElement | null>;
  status: ReactNode;
  local: Profile;
  remote?: RemoteState;
  execute: Execute;
  busy: boolean;
};

export function Manage({ heading, status, local, remote, execute, busy }: Props) {
  const { decision, error, choose, confirm } = useDecision(local, execute);
  const devices = remote?.devices ?? [local.device];
  const count = devices.length === 1 ? "1 aparelho" : `${devices.length} aparelhos`;

  return (
    <>
      <Box
        id="nb-sync-title"
        title="Aparelhos conectados"
        heading={heading}
        meta={<p>{count}</p>}
        className="nb-sync"
      >
        {status}
        <ul className="nb-rows nb-devices">
          {devices.map((device) => (
            <DeviceRow
              device={device}
              local={local}
              busy={busy}
              execute={execute}
              onRemove={() => choose(detach(device))}
              key={device.id}
            />
          ))}
        </ul>
      </Box>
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
    </>
  );
}

function useDecision(local: Profile, execute: Execute) {
  const [decision, setDecision] = useState<Confirmation>();
  const [error, setError] = useState("");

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

  return { decision, error, choose, confirm };
}
