import { type ReactNode, useState } from "react";
import { Action, Credentials } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { type StudentSession, submit } from "~/features/identity/session";
import { useSite } from "~/ui/brand";
import { ButtonLink } from "~/ui/elements";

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
      icon="enroll"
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
    <IdentityPanel icon="lock" title="Cadastro fechado">
      <Outcome login={login}>
        Novas contas não estão sendo aceitas no momento. Quem já tem conta pode entrar
        normalmente.
      </Outcome>
    </IdentityPanel>
  );
}

function Received({ login }: { login: string }) {
  return (
    <IdentityPanel icon="check" confirmed title="Cadastro recebido">
      <Outcome login={login} live>
        Solicitação recebida. Entre com seu e-mail e senha.
      </Outcome>
    </IdentityPanel>
  );
}

function Outcome(props: { login: string; live?: boolean; children: ReactNode }) {
  return (
    <div className="identity-status">
      <p className="identity-lead" role={props.live ? "status" : undefined}>
        {props.children}
      </p>
      <div className="identity-actions">
        <ButtonLink href={props.login} primary press>
          Entrar
        </ButtonLink>
      </div>
    </div>
  );
}
