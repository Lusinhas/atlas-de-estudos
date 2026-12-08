import { useState } from "react";
import { Action, Credentials } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { type StudentSession, submit } from "~/features/identity/session";
import { useSite } from "~/ui/brand";
import { ButtonLink, Icon } from "~/ui/elements";

interface RegisterProps {
  state: StudentSession;
  login: string;
  onRegistered: (email: string) => void;
}

export function Register({ state, login, onRegistered }: RegisterProps) {
  const [sent, confirm] = useState(false);
  const { shortName } = useSite();

  if (!state.registrationOpen) {
    return <Closed login={login} />;
  }

  if (sent) {
    return <Received login={login} />;
  }

  async function create(form: FormData, signal: AbortSignal) {
    const email = String(form.get("email")).trim();
    await submit("register", { email, password: form.get("password") }, signal);

    if (!signal.aborted) {
      if (state.emailVerificationRequired) {
        onRegistered(email);
      } else {
        confirm(true);
      }
    }
  }

  const description = state.emailVerificationRequired
    ? "Depois do cadastro, enviaremos um link para confirmar o seu e-mail."
    : `Use o seu e-mail e uma senha longa para entrar no ${shortName}.`;

  return (
    <IdentityPanel
      title="Criar conta de estudante"
      back={login}
      description={description}
    >
      <Action label="Criar conta" perform={create} className="identity-form">
        <Credentials creating />
      </Action>
    </IdentityPanel>
  );
}

function Closed({ login }: { login: string }) {
  return (
    <IdentityPanel title="Cadastro fechado" back={login}>
      <p className="notice">
        <Icon name="lock" size={16} />
        Novas contas não estão sendo aceitas no momento. Quem já tem conta pode entrar
        normalmente.
      </p>
    </IdentityPanel>
  );
}

function Received({ login }: { login: string }) {
  return (
    <IdentityPanel title="Cadastro recebido">
      <p className="notice success" role="status">
        <Icon name="success" size={16} />
        Solicitação recebida. Entre com seu e-mail e senha.
      </p>
      <div className="identity-actions">
        <ButtonLink href={login} primary press>
          Entrar
        </ButtonLink>
      </div>
    </IdentityPanel>
  );
}
