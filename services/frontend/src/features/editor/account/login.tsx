import { request } from "~/features/editor/session";
import { Action, Field, Secret } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";

export function Login() {
  return (
    <IdentityPanel
      title="Acesso da equipe"
      scene="access"
      description="Entre para revisar e publicar o material da plataforma."
    >
      <Action
        label="Entrar na administração"
        perform={signIn}
        className="identity-form"
      >
        <Field
          label="Usuário"
          name="usuario"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
        <Secret name="senha" label="Senha" />
      </Action>
      <p className="identity-switch">
        Estuda no Atlas? <a href="/entrar">Entre com a sua conta de estudante</a>.
      </p>
    </IdentityPanel>
  );
}

async function signIn(form: FormData) {
  await request("login", "POST", "", {
    username: form.get("usuario"),
    password: form.get("senha"),
  });
  location.reload();
}
