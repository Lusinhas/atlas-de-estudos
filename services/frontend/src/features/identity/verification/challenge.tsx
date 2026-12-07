import { useEffect, useId, useRef, useState } from "react";
import { Action } from "~/features/identity/controls";
import { type Factor, submit } from "~/features/identity/session";
import { Code } from "~/features/identity/totp";
import { Icon } from "~/ui/elements";

import { MethodOptions, methodLabels } from "./methods";

interface ChallengeProps {
  methods: readonly Factor[];
  onComplete: () => void;
}

export function MfaChallenge({ methods, onComplete }: ChallengeProps) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [choice, setChoice] = useState<Factor>();
  const method = choice && methods.includes(choice) ? choice : methods[0];
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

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
    <section className="board identity-step" aria-labelledby={`${id}-title`}>
      <header className="board-head">
        <h2 id={`${id}-title`} ref={heading} tabIndex={-1}>
          Verificação em duas etapas
        </h2>
        <p>Segunda etapa do acesso</p>
      </header>
      <MethodOptions
        methods={methods}
        selected={method}
        id={id}
        busy={busy}
        select={setChoice}
      />
      {method ? (
        <div className="identity-step" key={method}>
          <Action label={methodLabels[method].action} perform={verify} onBusy={setBusy}>
            {method === "totp" && <Code />}
          </Action>
        </div>
      ) : (
        <p className="row-note danger" role="alert">
          <Icon name="alert" size={16} />
          Reinicie o login para consultar os métodos da conta.
        </p>
      )}
    </section>
  );
}
