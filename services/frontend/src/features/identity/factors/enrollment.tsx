import { useState } from "react";
import { Action, Dialog } from "~/features/identity/controls";
import { type Factor, submit } from "~/features/identity/session";
import { type Prepared, prepare, type Setup } from "~/features/identity/totp";
import { SetupSteps } from "~/features/identity/verification";
import type { Assertion } from "~/features/identity/webauthn";

type Pending =
  | { method: "totp"; setup: Prepared }
  | { method: "passkey"; challenge: Assertion };

export interface Selection {
  method: Factor;
  remove?: { label: string; id?: string; last: boolean };
}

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
    const password = String(data.get("password") ?? "");
    if (remove) {
      await submit("mfa/remove", { method, id: remove.id, password });
    } else if (pending?.method === "passkey") {
      const { confirmPasskey } = await import("~/features/identity/webauthn");
      await confirmPasskey(pending.challenge, signal);
    } else if (pending?.method === "totp") {
      await submit("mfa/totp/finish", { code: data.get("code") });
    } else {
      const next = await start(method, data, password, signal);
      if (!signal.aborted) {
        setPending(next);
      }

      return;
    }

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

async function start(
  method: Factor,
  data: FormData,
  password: string,
  signal: AbortSignal,
): Promise<Pending> {
  if (method === "passkey") {
    const { enrollPasskey } = await import("~/features/identity/webauthn");
    const label = String(data.get("label") ?? "").trim();
    return { method, challenge: await enrollPasskey(password, label, signal) };
  }

  const setup = await submit<Setup>("mfa/totp/start", { password });
  return { method, setup: await prepare(setup) };
}
