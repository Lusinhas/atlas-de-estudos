import type { FormEvent } from "react";
import { Action, Secret } from "~/features/identity/controls";
import { Toast } from "~/ui/elements";
import { request, useAction } from "./request";

export function Login() {
  return (
    <div className="wrap identity editor-login">
      <nav className="crumb" aria-label="Caminho da página">
        <a href="/">Início</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Administração</span>
      </nav>
      <section
        className="identity-card"
        data-screen="entrar"
        aria-labelledby="team-title"
      >
        <div className="identity-visual" aria-hidden="true">
          <img src="/art/sections/area-linguagens.png" alt="" />
        </div>
        <div className="identity-content">
          <h1 id="team-title">Acesso da equipe</h1>
          <p>
            Entre com seu usuário editorial para revisar e publicar materiais no Atlas.
          </p>
          <Action
            label="Entrar na administração"
            perform={async (form) => {
              await request("login", "POST", "", {
                username: form.get("usuario"),
                password: form.get("senha"),
              });
              location.reload();
            }}
          >
            <label>
              Usuário
              <input
                name="usuario"
                autoComplete="username"
                autoCapitalize="none"
                required
              />
            </label>
            <Secret name="senha" label="Senha" />
          </Action>
        </div>
      </section>
    </div>
  );
}

export function Account({ token, inline }: { token: string; inline?: boolean }) {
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
    <form
      method="post"
      aria-label="Alterar senha"
      className={inline ? "editor-form editor-password" : "editor-form panel"}
      onSubmit={submit}
    >
      {!inline && <h2>Alterar senha</h2>}
      <Secret name="currentPassword" label="Senha atual" />
      <Secret name="newPassword" label="Nova senha" creating />
      <button className="button primary" type="submit" disabled={action.pending}>
        Alterar senha
      </button>
      <Toast {...action.notice} />
    </form>
  );
}
