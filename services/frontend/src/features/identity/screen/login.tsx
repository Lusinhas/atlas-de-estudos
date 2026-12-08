import { useEffect, useState } from "react";
import { navigate } from "~/features/identity/access";
import { Action, Credentials, Toast } from "~/features/identity/controls";
import { destination, type StudentSession, submit } from "~/features/identity/session";
import { MfaChallenge } from "~/features/identity/verification";

interface LoginProps {
  initial: StudentSession;
  url: URL;
  target?: string;
}

export function Login({ initial, url, target }: LoginProps) {
  const [state, update] = useState(initial);
  const complete = () => navigate(target ?? destination(url));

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
      <Action label="Entrar" perform={enter} className="identity-form">
        <Credentials />
        <Options recovery={state.passwordRecoveryAvailable} />
      </Action>
      {state.registrationOpen && (
        <p className="identity-switch">
          Não tem conta?{" "}
          <a href={state.accessRequired ? "/?conta=cadastro" : "/cadastro"}>
            Criar conta
          </a>
        </p>
      )}
      <PasswordChanged />
    </>
  );
}

function Options({ recovery }: { recovery: boolean }) {
  return (
    <div className="identity-options">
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
