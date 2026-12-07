import { useState } from "react";
import { useFragment } from "~/features/identity/access";
import { Action } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { submit } from "~/features/identity/session";
import { ButtonLink } from "~/ui/elements";

export function Verify({ login }: { login: string }) {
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
      title={done ? "E-mail confirmado" : "Verificar e-mail"}
      scene="confirmation"
      icon={done ? "mailed" : "mail"}
      back={done ? undefined : login}
      step={step}
    >
      {done ? (
        <>
          <p className="identity-lead" role="status">
            Você já pode entrar no Atlas com seu e-mail e senha.
          </p>
          <ButtonLink href={login} primary press>
            Entrar
          </ButtonLink>
        </>
      ) : token ? (
        <Action
          key={token}
          className="identity-form"
          label="Verificar e-mail"
          perform={verify}
        >
          <p className="identity-lead">
            Confirme que este endereço de e-mail é seu para concluir o cadastro.
          </p>
        </Action>
      ) : (
        <p className="identity-lead">
          Abra o link de verificação enviado ao seu e-mail.
        </p>
      )}
    </IdentityPanel>
  );
}
