import type { FormEvent } from "react";
import { request, useAction } from "./request";

export function Login() {
  const action = useAction();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    action.run(async () => {
      await request("login", "POST", "", {
        username: form.get("usuario"),
        password: form.get("senha"),
      });
      location.reload();

      return undefined;
    });
  }

  return (
    <form method="post" className="editor-form panel" onSubmit={submit}>
      <label>
        Usuário
        <input name="usuario" autoComplete="username" required />
      </label>
      <label>
        Senha
        <input type="password" name="senha" autoComplete="current-password" required />
      </label>
      <button className="button primary" type="submit" disabled={action.pending}>
        {action.pending ? "Entrando…" : "Entrar na administração"}
      </button>
      {action.message && <p role="alert">{action.message}</p>}
    </form>
  );
}

export function Account({ token }: { token: string }) {
  const action = useAction();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    action.run(async () => {
      await request("password", "POST", token, Object.fromEntries(form));
      location.reload();

      return undefined;
    });
  }

  return (
    <form method="post" className="editor-form panel" onSubmit={submit}>
      <h2>Alterar senha</h2>
      <label>
        Senha atual
        <input
          name="currentPassword"
          autoComplete="current-password"
          type="password"
          required
        />
      </label>
      <label>
        Nova senha
        <input
          type="password"
          minLength={12}
          autoComplete="new-password"
          name="newPassword"
          required
        />
      </label>
      <button className="button primary" type="submit" disabled={action.pending}>
        Alterar senha
      </button>
      <p role="status">{action.message}</p>
    </form>
  );
}
