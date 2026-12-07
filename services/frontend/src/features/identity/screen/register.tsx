import { useState } from "react";
import { Action, Field, Secret } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { type StudentSession, submit } from "~/features/identity/session";
import { ButtonLink } from "~/ui/elements";

interface RegisterProps {
  state: StudentSession;
  login: string;
  onRegistered: (email: string) => void;
}

export function Email() {
  return (
    <Field label="E-mail" name="email" type="email" autoComplete="username" required />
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

export function Register({ state, login, onRegistered }: RegisterProps) {
  const [sent, confirm] = useState(false);

  if (!state.registrationOpen) {
    return (
      <IdentityPanel
        title="Cadastro fechado"
        scene="enrollment"
        icon="padlock"
        back={login}
      >
        <p className="identity-lead">
          Novas contas não estão sendo aceitas no momento. Quem já tem conta pode entrar
          normalmente.
        </p>
      </IdentityPanel>
    );
  }

  if (sent) {
    return (
      <IdentityPanel title="Cadastro recebido" scene="enrollment" icon="success">
        <p className="identity-lead" role="status">
          Solicitação recebida. Entre com seu e-mail e senha.
        </p>
        <ButtonLink href={login} primary press>
          Entrar
        </ButtonLink>
      </IdentityPanel>
    );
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

  return (
    <IdentityPanel
      title="Criar conta de estudante"
      scene="enrollment"
      icon="enroll"
      back={login}
    >
      <Action className="identity-form" label="Criar conta" perform={create}>
        {state.emailVerificationRequired && (
          <p className="identity-lead">
            Depois do cadastro, enviaremos um link para confirmar o seu e-mail.
          </p>
        )}
        <Credentials creating />
      </Action>
    </IdentityPanel>
  );
}
