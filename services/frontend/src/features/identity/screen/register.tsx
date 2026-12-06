import { CircleCheck, LockKeyhole, UserRoundPlus } from "lucide-react";
import { useState } from "react";
import { Action, Secret } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { type StudentSession, submit } from "~/features/identity/session";
import { ButtonLink } from "~/ui/elements";

export function Email() {
  return (
    <label>
      E-mail
      <input name="email" type="email" autoComplete="username" required />
    </label>
  );
}

export function Credentials({ creating = false }: { creating?: boolean }) {
  return (
    <>
      <Email />
      <Secret label="Senha" creating={creating} />
    </>
  );
}

export function Register({
  state,
  onRegistered,
}: {
  state: StudentSession;
  onRegistered: (email: string) => void;
}) {
  const [sent, confirm] = useState(false);

  const login = state.accessRequired ? "/?conta=entrar" : "/entrar";

  if (!state.registrationOpen) {
    return (
      <IdentityPanel title="Cadastro fechado" icon={LockKeyhole}>
        <p>
          Novas contas não estão sendo aceitas no momento. Quem já tem conta pode entrar
          normalmente.
        </p>
        <div className="actions">
          <ButtonLink href="/" primary press>
            Voltar ao início
          </ButtonLink>
          <a className="identity-text" href={login}>
            Entrar
          </a>
        </div>
      </IdentityPanel>
    );
  }

  if (sent) {
    return (
      <IdentityPanel title="Cadastro recebido" icon={CircleCheck}>
        <p role="status">Solicitação recebida. Entre com seu e-mail e senha.</p>
        <div className="actions">
          <ButtonLink href={login} primary press>
            Entrar
          </ButtonLink>
        </div>
      </IdentityPanel>
    );
  }

  return (
    <IdentityPanel title="Criar conta de estudante" icon={UserRoundPlus} back>
      <Action
        label="Criar conta"
        perform={async (form, signal) => {
          const email = String(form.get("email")).trim();
          await submit("register", { email, password: form.get("password") }, signal);

          if (!signal.aborted) {
            if (state.emailVerificationRequired) {
              onRegistered(email);
            } else {
              confirm(true);
            }
          }
        }}
      >
        <Credentials creating />
      </Action>
      <p className="identity-switch">
        Já tem conta? <a href={login}>Entrar</a>
      </p>
    </IdentityPanel>
  );
}
