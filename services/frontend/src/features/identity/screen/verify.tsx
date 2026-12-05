import { useEffect, useState } from "react";
import { Action } from "~/features/identity/controls";
import { submit } from "~/features/identity/session";
import { Email } from "./register";

export function Verify() {
  const [token, setToken] = useState("");
  const [notice, notify] = useState("");

  useEffect(() => {
    const fragment = location.hash.slice(1);
    if (fragment) {
      setToken(fragment);
      history.replaceState(history.state, "", location.pathname + location.search);
    }
  }, []);

  return (
    <section className="panel">
      {notice ? (
        <p role="status">{notice}</p>
      ) : token ? (
        <Action
          label="Verificar e-mail"
          perform={async () => {
            await submit("verify", { token });
            setToken("");
            notify("E-mail verificado. Você já pode entrar.");
          }}
        />
      ) : (
        <Action
          label="Reenviar e-mail"
          perform={async (form) => {
            await submit("resend", { email: form.get("email") });
            notify("Se a conta precisar de verificação, você receberá uma mensagem.");
          }}
        >
          <Email />
        </Action>
      )}
      <a href="/?conta=entrar">Entrar na plataforma</a>
    </section>
  );
}
