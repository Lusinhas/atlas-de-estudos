import { KeyRound, Smartphone, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Action, Dialog, Secret } from "~/features/identity/controls";
import { type StudentSession, submit } from "~/features/identity/session";
import { Provision, prepare, type Setup } from "~/features/identity/totp";
import type { Assertion } from "~/features/identity/webauthn";

export type Method = StudentSession["methods"][number];

type Pending =
  | { method: "totp"; setup: Awaited<ReturnType<typeof prepare>> }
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
  const [closing, setClosing] = useState<"cancel" | "complete" | null>(null);
  const { method, remove } = selection;
  const name = method === "totp" ? "aplicativo autenticador" : "passkey";
  const finish =
    closing === "cancel" ? close : closing === "complete" ? complete : undefined;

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
      let next: Pending;
      if (method === "passkey") {
        const { enrollPasskey } = await import("~/features/identity/webauthn");
        const label = String(data.get("label") ?? "").trim();
        next = { method, challenge: await enrollPasskey(password, label, signal) };
      } else {
        const setup = await submit<Setup>("mfa/totp/start", { password });
        next = { method, setup: await prepare(setup) };
      }

      if (!signal.aborted) {
        setPending(next);
      }

      return;
    }

    if (!signal.aborted) {
      if (remove) {
        complete();
      } else {
        setClosing("complete");
      }
    }
  }

  function cancel() {
    if (remove) {
      close();
    } else {
      setClosing((current) => current ?? "cancel");
    }
  }

  return (
    <Dialog
      title={remove ? `Remover ${remove.label}?` : `Configurar ${name}`}
      close={cancel}
      focusStep={!!pending}
      animate={!remove}
      finish={finish}
      glyph={
        remove ? (
          <TriangleAlert size={22} aria-hidden="true" />
        ) : method === "totp" ? (
          <Smartphone size={22} aria-hidden="true" />
        ) : (
          <KeyRound size={22} aria-hidden="true" />
        )
      }
      busy={busy}
    >
      <Action
        key={pending ? "confirmation" : "password"}
        perform={confirm}
        onBusy={setBusy}
        cancel={cancel}
        submitDisabled={closing !== null}
        variant={remove ? "danger" : "primary"}
        label={remove ? "Remover método" : pending ? "Confirmar e ativar" : "Continuar"}
      >
        {remove && (
          <div className="account-warning">
            <p>
              Confirme a senha. A remoção exige uma verificação em duas etapas nos
              últimos cinco minutos.
            </p>
            {remove.last && (
              <p>
                Ao remover o último método, o acesso voltará a exigir apenas a senha.
              </p>
            )}
          </div>
        )}
        {!remove && !pending && (
          <p>Confirme sua senha para continuar a configuração.</p>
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
            <Secret label="Senha atual" />
          </>
        )}
      </Action>
    </Dialog>
  );
}
