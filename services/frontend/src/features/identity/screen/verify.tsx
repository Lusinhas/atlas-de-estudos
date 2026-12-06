import { Mail, MailCheck } from "lucide-react";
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

  return (
    <IdentityPanel
      title={done ? "E-mail confirmado" : "Verificar e-mail"}
      icon={done ? MailCheck : Mail}
      backToLogin={done ? undefined : login}
    >
      <div key={step} className="identity-verification">
        {done ? (
          <>
            <p role="status">Você já pode entrar no Atlas com seu e-mail e senha.</p>
            <div className="actions">
              <ButtonLink href={login} primary press>
                Entrar
              </ButtonLink>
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
          <p>Abra o link de verificação enviado ao seu e-mail.</p>
        )}
      </div>
    </IdentityPanel>
  );
}
