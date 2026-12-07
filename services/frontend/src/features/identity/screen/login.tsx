import { useEffect, useState } from "react";
import { navigate } from "~/features/identity/access";
import { Action, Credentials, Toast } from "~/features/identity/controls";
import { destination, type StudentSession, submit } from "~/features/identity/session";
import { MfaChallenge } from "~/features/identity/verification";

export function Login({ initial, url }: { initial: StudentSession; url: URL }) {
  const [state, update] = useState(initial);
  const complete = () => navigate(destination(url));

  if (state.pendingMfa) {
    return <MfaChallenge methods={state.methods} onComplete={complete} />;
  }

  async function enter(form: FormData) {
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
  }

  return (
    <>
      <section className="board" aria-labelledby="login-heading">
        <header className="board-head">
          <h2 id="login-heading">Dados de acesso</h2>
          <p>E-mail e senha</p>
        </header>
        <Action label="Entrar" perform={enter}>
          <Credentials />
          <Options recovery={state.passwordRecoveryAvailable} />
        </Action>
        {state.registrationOpen && (
          <p className="board-row identity-switch">
            Não tem conta?{" "}
            <a href={state.accessRequired ? "/?conta=cadastro" : "/cadastro"}>
              Criar conta
            </a>
          </p>
        )}
      </section>
      <PasswordChanged />
    </>
  );
}

function Options({ recovery }: { recovery: boolean }) {
  return (
    <div className="identity-options row-indent">
      <label className="identity-check">
        <input name="rememberMe" type="checkbox" />
        Lembrar de mim
      </label>
      {recovery && <a href="/?conta=recuperar">Esqueci minha senha</a>}
    </div>
  );
}

function PasswordChanged() {
  const [message, notify] = useState("");

  useEffect(() => {
    const url = new URL(location.href);

    if (url.searchParams.get("senha") === "alterada") {
      url.searchParams.delete("senha");
      history.replaceState(history.state, "", url);
      notify("Senha alterada. Entre novamente com a nova senha.");
    }
  }, []);

  return <Toast message={message} dismiss={() => notify("")} />;
}
