import { useState } from "react";
import { Action } from "~/features/identity/controls";
import { Email } from "~/features/identity/screen/register";
import { submit } from "~/features/identity/session";
import { RecoveryStatus } from "~/features/identity/verification";

export const recoveryLink = "/?conta=recuperar";
const login = "/?conta=entrar";

export function Recover() {
  const [sent, confirm] = useState(false);

  return (
    <section className="panel verification-panel recovery-reset">
      {sent ? (
        <>
          <RecoveryStatus heading="Confira sua caixa de entrada" sent>
            Se houver uma conta com esse e-mail, você receberá um link para criar uma
            nova senha.
          </RecoveryStatus>
          <a className="button primary" href={login}>
            Voltar para o login
          </a>
        </>
      ) : (
        <>
          <Action
            label="Enviar link de recuperação"
            perform={async (form, signal) => {
              await submit(
                "password/reset/request",
                { email: form.get("email") },
                signal,
              );
              if (!signal.aborted) {
                confirm(true);
              }
            }}
          >
            <p>Informe o e-mail usado para entrar no Atlas.</p>
            <Email />
          </Action>
          <a className="recovery-other" href={login}>
            Voltar para o login
          </a>
        </>
      )}
    </section>
  );
}
