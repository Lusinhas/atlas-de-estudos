import { useId, useState } from "react";
import { Action } from "~/features/identity/controls";
import { submit } from "~/features/identity/session";
import { Code } from "~/features/identity/totp";
import { MethodOptions, methodLabels } from "~/features/identity/verification";
import type { Method } from "./enrollment";

export function MfaChallenge({
  methods,
  onComplete,
}: {
  methods: readonly Method[];
  onComplete: () => void;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [choice, setChoice] = useState<Method>();
  const method = choice && methods.includes(choice) ? choice : methods[0];

  async function verify(data: FormData, signal: AbortSignal) {
    if (method === "passkey") {
      const { verifyPasskey } = await import("~/features/identity/webauthn");
      await verifyPasskey(signal);
    } else {
      await submit("mfa/login/totp", { code: data.get("code") }, signal);
    }

    if (!signal.aborted) {
      onComplete();
    }
  }

  return (
    <section className="panel verification-panel" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Verificação em duas etapas</h2>
      <MethodOptions
        methods={methods}
        selected={method}
        id={id}
        busy={busy}
        select={setChoice}
      />
      {method ? (
        <Action
          key={method}
          label={methodLabels[method].action}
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
