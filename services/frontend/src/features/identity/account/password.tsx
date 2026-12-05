import { navigate } from "~/features/identity/access";
import { Action, Secret } from "~/features/identity/controls";
import { submit } from "~/features/identity/session";

export function Password() {
  return (
    <details className="panel">
      <summary>Alterar senha</summary>
      <Action
        label="Salvar nova senha"
        perform={async (data) => {
          await submit("password", Object.fromEntries(data));
          navigate("/?conta=entrar&senha=alterada");
        }}
      >
        <Secret name="currentPassword" label="Senha atual" />
        <Secret name="newPassword" label="Nova senha" creating />
        <p>
          Use pelo menos 12 caracteres. Após a alteração, entre novamente em cada
          aparelho.
        </p>
      </Action>
    </details>
  );
}
