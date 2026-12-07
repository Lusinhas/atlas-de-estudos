import type { ReactNode, RefObject } from "react";
import { Box } from "~/features/notebook/layout";
import { Icon } from "~/ui/elements";
import { ConnectForm, type Submit } from "./form";

type Props = {
  heading: RefObject<HTMLHeadingElement | null>;
  status: ReactNode;
  previous: boolean;
  busy: boolean;
  submit: Submit;
  restore: () => void;
};

export function Connect({ heading, status, previous, busy, submit, restore }: Props) {
  return (
    <Box
      id="nb-sync-title"
      title="Conectar seu caderno"
      heading={heading}
      className="nb-sync"
    >
      {status}
      {previous && (
        <div className="nb-previous">
          <p>Este navegador guarda um vínculo anterior com um cofre.</p>
          <button
            type="button"
            className="button small"
            disabled={busy}
            onClick={restore}
          >
            <Icon name="refresh" size={16} />
            Restaurar vínculo anterior
          </button>
        </div>
      )}
      <div className="nb-connect">
        <ConnectForm busy={busy} submit={submit} />
        <ConnectForm recover busy={busy} submit={submit} />
      </div>
    </Box>
  );
}
