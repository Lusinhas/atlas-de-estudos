import { useState } from "react";
import { navigate } from "~/features/identity/access";
import { Action } from "~/features/identity/controls";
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
      {url.searchParams.get("senha") === "alterada" && (
        <p role="status">Senha alterada. Entre novamente com a nova senha.</p>
      )}
      <Action
        label="Entrar"
        afterSubmit={
          <div className="login-options">
            <label>
              <input name="rememberMe" type="checkbox" />
              Lembrar de mim
            </label>
            <a href="/?conta=recuperar">Esqueci minha senha</a>
          </div>
        }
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
      </Action>
      {state.registrationOpen && (
        <a href={state.accessRequired ? "/?conta=cadastro" : "/cadastro"}>
          Criar uma conta
        </a>
      )}
      {state.emailVerificationRequired && (
        <p>
          <a href={state.accessRequired ? "/?conta=verificar" : "/verificar-email"}>
            Reenviar e-mail de verificação
          </a>
        </p>
      )}
    </section>
  );
}
