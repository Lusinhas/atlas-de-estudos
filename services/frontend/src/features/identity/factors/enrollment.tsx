import { useState } from "react";
import { Action, Dialog } from "~/features/identity/controls";
import { type StudentSession, submit } from "~/features/identity/session";
import { Provision, prepare, type Setup } from "~/features/identity/totp";
import {
  type Assertion,
  confirmPasskey,
  enrollPasskey,
} from "~/features/identity/webauthn";

export type Method = StudentSession["methods"][number];

type Pending =
  | { method: "totp"; setup: ReturnType<typeof prepare> }
  | { method: "passkey"; challenge: Assertion };

export interface Selection {
  method: Method;
  remove?: { label: string; id?: string; last: boolean };
}

export function Enrollment({
  selection,
  close,
  complete,
}: {
  selection: Selection;
  close: () => void;
  complete: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const { method, remove } = selection;
  const name = method === "totp" ? "aplicativo autenticador" : "passkey";

  async function confirm(data: FormData, signal: AbortSignal) {
    const password = String(data.get("password") ?? "");
    if (remove) {
      await submit("mfa/remove", { method, id: remove.id, password });
    } else if (pending?.method === "passkey") {
      await confirmPasskey(pending.challenge, signal);
    } else if (pending?.method === "totp") {
      await submit("mfa/totp/finish", { code: data.get("code") });
    } else {
      const next: Pending =
        method === "passkey"
          ? {
              method,
              challenge: await enrollPasskey(
                password,
                String(data.get("label") ?? "").trim(),
                signal,
              ),
            }
          : {
              method,
              setup: prepare(await submit<Setup>("mfa/totp/start", { password })),
            };

      if (!signal.aborted) {
        setPending(next);
      }

      return;
    }

    if (!signal.aborted) {
      complete();
    }
  }

  return (
    <Dialog
      title={remove ? `Remover ${remove.label}?` : `Configurar ${name}`}
      close={close}
      busy={busy}
    >
      <Action
        key={pending ? "confirmation" : "password"}
        perform={confirm}
        onBusy={setBusy}
        label={remove ? "Remover método" : pending ? "Confirmar e ativar" : "Continuar"}
      >
        {remove && (
          <p>
            Confirme a senha. Esta ação exige uma verificação em duas etapas nos últimos
            cinco minutos.
          </p>
        )}
        {remove?.last && (
          <p>Ao remover o último método, o acesso voltará a exigir apenas a senha.</p>
        )}
        {pending?.method === "passkey" ? (
          <p role="status">
            Confirme o acesso com a mesma passkey para ativá-la na sua conta.
          </p>
        ) : pending ? (
          <Provision setup={pending.setup} />
        ) : (
          <>
            {!remove && method === "passkey" && (
              <label>
                Nome da passkey
                <input name="label" autoComplete="off" maxLength={100} required />
              </label>
            )}
            <label>
              Senha atual
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
          </>
        )}
      </Action>
    </Dialog>
  );
}
