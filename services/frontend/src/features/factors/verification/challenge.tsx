import { useEffect, useId, useRef, useState } from "react";
import { Code } from "~/features/factors/methods";
import { Action } from "~/features/identity/controls";
import { type Factor, submit } from "~/features/identity/session";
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
      const { verifyPasskey } = await import("~/features/factors/methods");
      await verifyPasskey(signal);
    } else {
      await submit("mfa/login/totp", { code: data.get("code") }, signal);
    }

    if (!signal.aborted) {
      onComplete();
    }
  }

  return (
    <section
      className="identity-challenge identity-step"
      aria-labelledby={`${id}-title`}
    >
      <div className="identity-challenge-head">
        <h2 id={`${id}-title`} ref={heading} tabIndex={-1}>
          Verificação em duas etapas
        </h2>
        <p>Sua senha foi aceita. Confirme o acesso com um dos métodos da conta.</p>
      </div>
      <MethodOptions
        methods={methods}
        selected={method}
        id={id}
        busy={busy}
        select={setChoice}
      />
      {method ? (
        <div className="identity-step" key={method}>
          <Action
            label={methodLabels[method].action}
            perform={verify}
            onBusy={setBusy}
            className="identity-form"
          >
            {method === "totp" && <Code />}
          </Action>
        </div>
      ) : (
        <p className="notice danger" role="alert">
          <Icon name="alert" size={16} />
          Reinicie o login para consultar os métodos da conta.
        </p>
      )}
    </section>
  );
}
