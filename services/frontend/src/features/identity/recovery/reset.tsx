import { navigate } from "~/features/identity/access";
import { Action, Secret } from "~/features/identity/controls";
import { submit } from "~/features/identity/session";
import { useFragment } from "./token";

export function Reset() {
  const [token, clear] = useFragment();

  return (
    <section className="panel">
      {token ? (
        <Action
          label="Redefinir senha"
          perform={async (form) => {
            await submit("password/reset/complete", {
              token,
              password: form.get("password"),
            });
            clear();
            navigate("/?conta=entrar&senha=alterada");
          }}
        >
          <Secret label="Nova senha" creating />
          <p>Use pelo menos 12 caracteres.</p>
        </Action>
      ) : (
        <p>Abra o link de recuperação que você recebeu por e-mail.</p>
      )}
      <a href="/?conta=recuperar">Solicitar outro link</a>
    </section>
  );
}
