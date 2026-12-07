import { useState } from "react";
import { Action, Dialog } from "~/features/identity/controls";

import { conclude, type Pending, type Selection, start } from "./flow";
import { SetupSteps } from "./steps";

interface EnrollmentProps {
  selection: Selection;
  close: () => void;
  complete: () => void;
}

export function Enrollment({ selection, close, complete }: EnrollmentProps) {
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [closing, setClosing] = useState<"cancel" | "complete" | null>(null);
  const { method, remove } = selection;
  const name = method === "totp" ? "aplicativo autenticador" : "passkey";
  const finish =
    closing === "cancel" ? close : closing === "complete" ? complete : undefined;
  const stage = !pending
    ? "password"
    : pending.method === "passkey"
      ? "passkey"
      : pending.setup;

  async function confirm(data: FormData, signal: AbortSignal) {
    if (!remove && !pending) {
      const next = await start(method, data, signal);
      if (!signal.aborted) {
        setPending(next);
      }

      return;
    }

    await conclude(selection, pending, data, signal);
    if (!signal.aborted) {
      setClosing("complete");
    }
  }

  function cancel() {
    setClosing((current) => current ?? "cancel");
  }

  return (
    <Dialog
      title={remove ? `Remover ${remove.label}?` : `Configurar ${name}`}
      icon={remove ? "alert" : method === "totp" ? "phone" : "key"}
      danger={Boolean(remove)}
      close={cancel}
      focusStep={!!pending}
      finish={finish}
      busy={busy}
    >
      <Action
        className="identity-form"
        perform={confirm}
        onBusy={setBusy}
        cancel={cancel}
        submitDisabled={closing !== null}
        variant={remove ? "danger" : "primary"}
        label={remove ? "Remover método" : pending ? "Confirmar e ativar" : "Continuar"}
      >
        <SetupSteps method={method} removing={remove} stage={stage} />
      </Action>
    </Dialog>
  );
}
