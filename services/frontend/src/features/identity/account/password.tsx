import { navigate } from "~/features/identity/access";
import { Action } from "~/features/identity/controls";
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
        <label>
          Senha atual
          <input
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        <label>
          Nova senha
          <input
            name="newPassword"
            type="password"
            minLength={12}
            autoComplete="new-password"
            required
          />
        </label>
        <p>
          Use pelo menos 12 caracteres. Após a alteração, entre novamente em cada
          aparelho.
        </p>
      </Action>
    </details>
  );
}
