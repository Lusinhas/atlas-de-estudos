import { useState } from "react";
import { Action, Credentials } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { type StudentSession, submit } from "~/features/identity/session";
import { ButtonLink, Icon } from "~/ui/elements";

interface RegisterProps {
  state: StudentSession;
  login: string;
  onRegistered: (email: string) => void;
}

export function Register({ state, login, onRegistered }: RegisterProps) {
  const [sent, confirm] = useState(false);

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

  return (
    <IdentityPanel title="Criar conta de estudante" scene="enrollment" back={login}>
      <section className="board" aria-labelledby="register-heading">
        <header className="board-head">
          <h2 id="register-heading">Dados da conta</h2>
          <p>E-mail e senha</p>
        </header>
        <Action label="Criar conta" perform={create}>
          {state.emailVerificationRequired && (
            <p className="identity-lead">
              Depois do cadastro, enviaremos um link para confirmar o seu e-mail.
            </p>
          )}
          <Credentials creating />
        </Action>
      </section>
    </IdentityPanel>
  );
}

function Closed({ login }: { login: string }) {
  return (
    <IdentityPanel title="Cadastro fechado" scene="enrollment" back={login}>
      <div className="board">
        <p className="row-note">
          <Icon name="lock" size={16} />
          Novas contas não estão sendo aceitas no momento. Quem já tem conta pode entrar
          normalmente.
        </p>
      </div>
    </IdentityPanel>
  );
}

function Received({ login }: { login: string }) {
  return (
    <IdentityPanel title="Cadastro recebido" scene="enrollment">
      <div className="board">
        <p className="row-note success" role="status">
          <Icon name="success" size={16} />
          Solicitação recebida. Entre com seu e-mail e senha.
        </p>
        <div className="board-row row-actions">
          <ButtonLink href={login} primary press>
            Entrar
          </ButtonLink>
        </div>
      </div>
    </IdentityPanel>
  );
}
