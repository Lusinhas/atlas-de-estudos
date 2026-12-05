import { useState } from "react";
import { Action } from "~/features/identity/controls";
import { type StudentSession, submit } from "~/features/identity/session";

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
      <label>
        Senha
        <input
          name="password"
          type="password"
          required
          autoComplete={creating ? "new-password" : "current-password"}
          minLength={creating ? 12 : undefined}
        />
      </label>
    </>
  );
}

export function Register({ state }: { state: StudentSession }) {
  const [sent, confirm] = useState(false);

  return (
    <section className="panel">
      {!state.registrationOpen ? (
        <p>O cadastro de estudantes está fechado.</p>
      ) : sent ? (
        <p role="status">
          {state.emailVerificationRequired
            ? "Confira sua caixa de entrada para verificar o e-mail e entrar."
            : "Solicitação recebida. Entre com seu e-mail e senha."}
        </p>
      ) : (
        <Action
          label="Criar conta"
          perform={async (form) => {
            await submit("register", Object.fromEntries(form));
            confirm(true);
          }}
        >
          <Credentials creating />
          <p>Use uma senha de pelo menos 12 caracteres.</p>
        </Action>
      )}
      <a href={state.accessRequired ? "/?conta=entrar" : "/entrar"}>
        Entrar na plataforma
      </a>
    </section>
  );
}
