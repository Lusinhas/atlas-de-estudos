import { useState } from "react";
import { useFragment } from "~/features/identity/access";
import { Action } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { submit } from "~/features/identity/session";
import { ButtonLink, Icon } from "~/ui/elements";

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
      back={done ? undefined : login}
      step={step}
    >
      <div className="board">
        {done ? (
          <Confirmed login={login} />
        ) : token ? (
          <Action key={token} label="Verificar e-mail" perform={verify}>
            <p className="identity-lead">
              Confirme que este endereço de e-mail é seu para concluir o cadastro.
            </p>
          </Action>
        ) : (
          <p className="row-note">
            <Icon name="mail" size={16} />
            Abra o link de verificação enviado ao seu e-mail.
          </p>
        )}
      </div>
    </IdentityPanel>
  );
}

function Confirmed({ login }: { login: string }) {
  return (
    <>
      <p className="row-note success" role="status">
        <Icon name="mailed" size={16} />
        Você já pode entrar no Atlas com seu e-mail e senha.
      </p>
      <div className="board-row row-actions">
        <ButtonLink href={login} primary press>
          Entrar
        </ButtonLink>
      </div>
    </>
  );
}
