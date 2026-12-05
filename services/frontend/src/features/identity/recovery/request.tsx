import { useState } from "react";
import { Action } from "~/features/identity/controls";
import { Email } from "~/features/identity/screen/register";
import { submit } from "~/features/identity/session";

export function Recover() {
  const [sent, confirm] = useState(false);

  return (
    <section className="panel">
      {sent ? (
        <p role="status">
          Se houver uma conta com esse e-mail, você receberá um link para criar uma nova
          senha.
        </p>
      ) : (
        <Action
          label="Enviar link de recuperação"
          perform={async (form) => {
            await submit("password/reset/request", { email: form.get("email") });
            confirm(true);
          }}
        >
          <p>Informe o e-mail usado para entrar no Atlas.</p>
          <Email />
        </Action>
      )}
      <a href="/?conta=entrar">Voltar para o login</a>
    </section>
  );
}
