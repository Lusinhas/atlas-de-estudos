import { Mail, MailCheck } from "lucide-react";
import { useState } from "react";
import { Action } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { useFragment } from "~/features/identity/recovery/token";
import { submit } from "~/features/identity/session";

export function Verify() {
  const [token, clear] = useFragment();
  const [confirmed, confirm] = useState(false);
  const done = !token && confirmed;

  return (
    <IdentityPanel
      title={done ? "E-mail confirmado" : "Verificar e-mail"}
      icon={done ? MailCheck : Mail}
    >
      {done ? (
        <>
          <p role="status">Você já pode entrar no Atlas com seu e-mail e senha.</p>
          <div className="actions">
            <a className="button primary" href="/?conta=entrar">
              Entrar
            </a>
          </div>
        </>
      ) : token ? (
        <>
          <p>Confirme que este endereço de e-mail é seu para concluir o cadastro.</p>
          <Action
            key={token}
            label="Verificar e-mail"
            perform={async (_, signal) => {
              await submit("verify", { token }, signal);
              if (!signal.aborted) {
                confirm(true);
                clear();
              }
            }}
          />
        </>
      ) : (
        <>
          <p>Abra o link de verificação enviado ao seu e-mail.</p>
          <div className="actions">
            <a className="button primary" href="/">
              Voltar ao início
            </a>
          </div>
        </>
      )}
    </IdentityPanel>
  );
}
