import { Field } from "~/features/editor/controls";
import { Trail } from "~/features/editor/navigation";
import { request } from "~/features/editor/session";
import { Action, Secret } from "~/features/identity/controls";
import { PageHeader } from "~/ui/elements";

export function Login() {
  return (
    <div className="wrap page editor-login">
      <Trail steps={[{ label: "Área editorial" }]} />
      <PageHeader
        eyebrow="Área restrita"
        title="Acesso da equipe"
        description="Entre para revisar e publicar o material da plataforma."
        image="/art/sections/home-faq.png"
      />
      <section className="board editor-login-board" aria-labelledby="team-heading">
        <header className="board-head">
          <h2 id="team-heading">Credenciais da equipe</h2>
          <p>Usuário e senha</p>
        </header>
        <Action label="Entrar na administração" perform={signIn}>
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
        <p className="board-row identity-switch">
          Estuda no Atlas? <a href="/entrar">Entre com a sua conta de estudante</a>.
        </p>
      </section>
    </div>
  );
}

async function signIn(form: FormData) {
  await request("login", "POST", "", {
    username: form.get("usuario"),
    password: form.get("senha"),
  });
  location.reload();
}
