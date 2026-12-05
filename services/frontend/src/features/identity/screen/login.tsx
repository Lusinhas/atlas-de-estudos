import { useState } from "react";
import { navigate } from "~/features/identity/access";
import { Action, Secret } from "~/features/identity/controls";
import { MfaChallenge } from "~/features/identity/factors";
import { destination, type StudentSession, submit } from "~/features/identity/session";
import { Icon } from "~/ui/elements";
import { Email } from "./register";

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
        perform={async (form) => {
          const next = await submit<StudentSession>("login", Object.fromEntries(form));
          if (next.authenticated) {
            complete();
          } else {
            update(next);
          }
        }}
      >
        <Email />
        <Secret
          label="Senha"
          action={
            <a className="forgot-password" href="/?conta=recuperar">
              <span>
                <Icon name="key" size={16} />
                Esqueci minha senha
              </span>
            </a>
          }
        />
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
