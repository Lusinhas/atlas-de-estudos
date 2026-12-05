import { useState } from "react";
import { navigate } from "~/features/identity/access";
import { Action, PasswordChanged } from "~/features/identity/controls";
import { MfaChallenge } from "~/features/identity/factors";
import { destination, type StudentSession, submit } from "~/features/identity/session";
import { Credentials } from "./register";

export function Login({ initial, url }: { initial: StudentSession; url: URL }) {
  const [state, update] = useState(initial);
  const complete = () => navigate(destination(url));

  if (state.pendingMfa) {
    return <MfaChallenge methods={state.methods} onComplete={complete} />;
  }

  return (
    <section className="panel">
      <PasswordChanged />
      <Action
        label="Entrar"
        perform={async (form) => {
          const next = await submit<StudentSession>("login", {
            email: form.get("email"),
            password: form.get("password"),
            rememberMe: form.has("rememberMe"),
          });
          if (next.authenticated) {
            complete();
          } else {
            update(next);
          }
        }}
      >
        <Credentials />
        <div className="login-options">
          <label>
            <input name="rememberMe" type="checkbox" />
            Lembrar de mim
          </label>
          <a href="/?conta=recuperar">Esqueci minha senha</a>
        </div>
      </Action>
      {state.registrationOpen && (
        <p className="identity-switch">
          Não tem conta?{" "}
          <a
            className="button signup-link"
            href={state.accessRequired ? "/?conta=cadastro" : "/cadastro"}
          >
            Criar conta
          </a>
        </p>
      )}
    </section>
  );
}
