import { useState } from "react";
import { useFragment } from "~/features/identity/access";
import { Action } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { submit } from "~/features/identity/session";
import { useSite } from "~/ui/brand";
import { ButtonLink } from "~/ui/elements";
import { Instructions } from "./inbox";

interface VerifyProps {
  login: string;
  required: boolean;
}

export function Verify({ login, required }: VerifyProps) {
  const [token, clear] = useFragment();
  const [confirmed, confirm] = useState(false);
  const done = !token && confirmed;
  const step = done ? "confirmed" : token ? "verify" : "instructions";

  async function verify(_: FormData, signal: AbortSignal) {
    await submit("verify", { token }, signal);

    if (!signal.aborted) {
      confirm(true);
      clear();
    }
  }

  return (
    <IdentityPanel
      icon={done ? "check" : "mail"}
      confirmed={done}
      title={done ? "E-mail confirmado" : "Verificar e-mail"}
      back={token ? login : undefined}
      step={step}
    >
      {done ? (
        <Confirmed login={login} />
      ) : token ? (
        <Action
          key={token}
          label="Verificar e-mail"
          perform={verify}
          className="identity-form"
        >
          <p className="identity-lead">
            Confirme que este endereço de e-mail é seu para concluir o cadastro.
          </p>
        </Action>
      ) : (
        <Instructions login={login} required={required} />
      )}
    </IdentityPanel>
  );
}

function Confirmed({ login }: { login: string }) {
  const { shortName } = useSite();

  return (
    <div className="identity-status">
      <p className="identity-lead" role="status">
        {`Você já pode entrar no ${shortName} com seu e-mail e senha.`}
      </p>
      <div className="identity-actions">
        <ButtonLink href={login} primary press>
          Entrar
        </ButtonLink>
      </div>
    </div>
  );
}
