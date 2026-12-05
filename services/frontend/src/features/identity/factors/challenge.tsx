import { useState } from "react";
import { Action } from "~/features/identity/controls";
import { submit } from "~/features/identity/session";
import { Code } from "~/features/identity/totp";
import type { Method } from "./enrollment";

export function MfaChallenge({
  methods,
  onComplete,
}: {
  methods: readonly Method[];
  onComplete: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [choice, setChoice] = useState<Method | undefined>(methods[0]);
  const method = choice && methods.includes(choice) ? choice : methods[0];
  async function verify(data: FormData, signal: AbortSignal) {
    if (method === "passkey") {
      const { verifyPasskey } = await import("~/features/identity/webauthn");
      await verifyPasskey(signal);
    } else {
      await submit("mfa/login/totp", { code: data.get("code") });
    }

    if (!signal.aborted) {
      onComplete();
    }
  }

  return (
    <section className="panel" aria-label="Verificação em duas etapas">
      <h2>Verificação em duas etapas</h2>
      {methods.length > 1 && (
        <fieldset disabled={busy}>
          <legend>Como você quer confirmar o acesso?</legend>
          {methods.map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="factor"
                value={value}
                checked={value === method}
                onChange={() => setChoice(value)}
              />
              {value === "passkey" ? "Passkey" : "Aplicativo autenticador"}
            </label>
          ))}
        </fieldset>
      )}
      {method ? (
        <Action
          key={method}
          label={method === "passkey" ? "Usar passkey" : "Confirmar código"}
          perform={verify}
          onBusy={setBusy}
        >
          {method === "totp" && <Code />}
        </Action>
      ) : (
        <p role="alert">Reinicie o login para consultar os métodos da conta.</p>
      )}
    </section>
  );
}
